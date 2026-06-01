/**
 * IPC 频道：import:*
 *
 * 处理 scope.csv 导入的两个阶段：
 *   1. import:parse_csv  → 解析 CSV 字节流，返回预览数据与校验结果（不写入 DB）
 *   2. import:commit     → 用户确认后，将预览数据写入数据库（处理重复 id 副本策略）
 *
 * CSV 格式（固定 5 列）：
 *   id, title, contract_ref, acceptance, status
 *
 * 校验规则：
 *   Errors（阻止导入）：
 *     - 缺列（少于 5 列头）
 *     - id 为空
 *     - status 非法（不在枚举中）
 *   Warnings（允许导入）：
 *     - acceptance 为空
 *     - contract_ref 为空
 *     - title 超过 200 字符
 *
 * 重复 id 策略（在 commit 阶段处理）：
 *   若导入行 id 已存在于项目中，创建副本：id → id-1, id-2, ...
 *   副本保留 source_id、import_batch_id、import_row 追溯字段
 */

import { ipcMain, dialog, BrowserWindow } from 'electron'
import fs from 'fs'
import path from 'path'
import Papa from 'papaparse'
import { randomUUID } from 'crypto'
import { getDb } from '../db'
import type { ScopeStatus, ParseResult, ParsedRow, ImportIssue, CsvPickResult } from '../../preload/api-types'
import { VALID_SCOPE_STATUSES, normalizeImportStatus } from '../services/scope-rules'

export type { ParseResult, ParsedRow, ImportIssue }

const REQUIRED_COLUMNS = ['id', 'title', 'contract_ref', 'acceptance', 'status']

/** 解析 CSV 文本，供 parse_csv 与 pick_and_parse 共用 */
export function parseCsvText(csvText: string): ParseResult {
  const errors: ImportIssue[] = []
  const warnings: ImportIssue[] = []

  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase()
  })

  const presentColumns = parsed.meta.fields ?? []
  const missingColumns = REQUIRED_COLUMNS.filter(c => !presentColumns.includes(c))
  if (missingColumns.length > 0) {
    errors.push({ row: 1, field: 'header', message: `缺少必需列：${missingColumns.join(', ')}` })
    return { rows: [], errors, warnings }
  }

  const rows: ParsedRow[] = []

  parsed.data.forEach((row, idx) => {
    const lineNum = idx + 2

    const id = row['id']?.trim() ?? ''
    const title = row['title']?.trim() ?? ''
    const contract_ref = row['contract_ref']?.trim() ?? ''
    const acceptance = row['acceptance']?.trim() ?? ''
    const status = row['status']?.trim().toLowerCase() as ScopeStatus

    if (!id) {
      errors.push({ row: lineNum, field: 'id', message: 'id 不能为空' })
      return
    }
    if (!VALID_SCOPE_STATUSES.includes(status)) {
      errors.push({ row: lineNum, field: 'status', message: `status 值非法：${row['status']}（允许：${VALID_SCOPE_STATUSES.join('/')}）` })
      return
    }

    if (!acceptance) warnings.push({ row: lineNum, field: 'acceptance', message: '建议填写验收标准（acceptance）' })
    if (!contract_ref) warnings.push({ row: lineNum, field: 'contract_ref', message: '建议填写合同引用（contract_ref）' })
    if (title.length > 200) warnings.push({ row: lineNum, field: 'title', message: `title 超过 200 字符（当前 ${title.length} 字符）` })

    const normalized = normalizeImportStatus(status, lineNum)
    if (normalized.warning) warnings.push(normalized.warning)

    rows.push({ row: lineNum, id, title, contract_ref, acceptance, status: normalized.status })
  })

  return { rows, errors, warnings }
}

export function registerImportHandlers(): void {
  ipcMain.handle('import:parse_csv', (_event, csvText: string): ParseResult => parseCsvText(csvText))

  // ── import:pick_and_parse ─────────────────────────────────────────────
  ipcMain.handle('import:pick_and_parse', async (event): Promise<CsvPickResult | null> => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(win!, {
      title: '选择 scope.csv',
      filters: [{ name: 'CSV 文件', extensions: ['csv'] }],
      properties: ['openFile']
    })
    if (result.canceled || result.filePaths.length === 0) return null

    const filePath = result.filePaths[0]
    const csvText = fs.readFileSync(filePath, 'utf-8')
    const parsed = parseCsvText(csvText)
    return { fileName: path.basename(filePath), ...parsed }
  })

  // ── import:commit ─────────────────────────────────────────────────────
  // 将 parse_csv 返回的有效行写入数据库
  // 返回 { imported, skipped, duplicates } 统计
  ipcMain.handle('import:commit', (_event, projectId: string, rows: ParsedRow[]) => {
    const db = getDb()
    const batchId = randomUUID()
    const now = new Date().toISOString()
    let imported = 0
    let duplicates = 0

    const existsStmt = db.prepare(`SELECT id FROM scope_items WHERE id = ? AND project_id = ?`)
    const insertStmt = db.prepare(`
      INSERT INTO scope_items (id, project_id, title, contract_ref, acceptance,
        status, notes, source_id, import_batch_id, import_row, created_at, updated_at)
      VALUES (@id, @project_id, @title, @contract_ref, @acceptance,
        @status, NULL, @source_id, @import_batch_id, @import_row, @created_at, @updated_at)
    `)

    const commitAll = db.transaction((batchRows: ParsedRow[]) => {
      for (const row of batchRows) {
        let finalId = row.id
        let sourceId: string | null = null

        if (existsStmt.get(row.id, projectId)) {
          let suffix = 1
          do {
            finalId = `${row.id}-${suffix}`
            suffix++
          } while (existsStmt.get(finalId, projectId))
          sourceId = row.id
          duplicates++
        }

        insertStmt.run({
          id: finalId,
          project_id: projectId,
          title: row.title,
          contract_ref: row.contract_ref,
          acceptance: row.acceptance,
          status: row.status,
          source_id: sourceId,
          import_batch_id: batchId,
          import_row: row.row,
          created_at: now,
          updated_at: now
        })
        imported++
      }
    })

    commitAll(rows)
    return { success: true, imported, duplicates, batchId }
  })
}
