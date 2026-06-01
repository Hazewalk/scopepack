/**
 * IPC 频道：scope_item:*
 *
 * 管理范围条目（Scope Items）的增删查改。
 * 范围条目是 ScopePack 的核心数据单元，对应合同中每一个功能点/交付点。
 *
 * 频道列表：
 *   scope_item:list    → 获取某项目下所有范围条目
 *   scope_item:get     → 按 id+project_id 获取单条
 *   scope_item:create  → 新建条目（手动录入）
 *   scope_item:update  → 更新条目字段（含状态切换）
 *   scope_item:delete  → 删除条目（级联删除其证据）
 *   scope_item:reorder → 调整排序（V0.2 预留，当前返回 TODO）
 *
 * 状态变更规则（R1 强规则）：
 *   切换到 delivered 时，若该条目证据数量为 0，则阻止操作并返回错误。
 */

import { ipcMain } from 'electron'
import { getDb } from '../db'
import type { ScopeItem, ScopeStatus } from '../../preload/api-types'
import {
  VALID_SCOPE_STATUSES,
  R1_CODE,
  R1_ERROR_ZH,
  canMarkDelivered
} from '../services/scope-rules'

export function registerScopeItemHandlers(): void {
  // ── scope_item:list ───────────────────────────────────────────────────
  // 返回项目下所有条目，附带每条的证据数量（用于 UI 显示和 Preflight 判断）
  ipcMain.handle('scope_item:list', (_event, projectId: string) => {
    const db = getDb()
    return db.prepare(`
      SELECT s.*,
             COUNT(e.id) AS evidence_count
      FROM scope_items s
      LEFT JOIN evidence e ON e.scope_item_id = s.id AND e.project_id = s.project_id
      WHERE s.project_id = ?
      GROUP BY s.id, s.project_id
      ORDER BY s.id ASC
    `).all(projectId)
  })

  // ── scope_item:get ────────────────────────────────────────────────────
  ipcMain.handle('scope_item:get', (_event, id: string, projectId: string) => {
    const db = getDb()
    return db.prepare(`SELECT * FROM scope_items WHERE id = ? AND project_id = ?`).get(id, projectId) ?? null
  })

  // ── scope_item:create ─────────────────────────────────────────────────
  ipcMain.handle('scope_item:create', (_event, data: Omit<ScopeItem, 'created_at' | 'updated_at'>) => {
    const db = getDb()
    const now = new Date().toISOString()

    // 检查 id 是否已存在于该项目（同项目内 id 唯一）
    const existing = db.prepare(`SELECT id FROM scope_items WHERE id = ? AND project_id = ?`)
      .get(data.id, data.project_id)
    if (existing) {
      return { success: false, error: `条目 id "${data.id}" 在该项目中已存在` }
    }

    if (!VALID_SCOPE_STATUSES.includes(data.status)) {
      return { success: false, error: `非法 status 值：${data.status}` }
    }

    db.prepare(`
      INSERT INTO scope_items (id, project_id, title, contract_ref, acceptance,
        status, notes, source_id, import_batch_id, import_row, created_at, updated_at)
      VALUES (@id, @project_id, @title, @contract_ref, @acceptance,
        @status, @notes, @source_id, @import_batch_id, @import_row, @created_at, @updated_at)
    `).run({ ...data, source_id: null, import_batch_id: null, import_row: null, created_at: now, updated_at: now })

    return { success: true }
  })

  // ── scope_item:update ─────────────────────────────────────────────────
  // 状态切换到 delivered 时，执行 R1 规则检查
  ipcMain.handle('scope_item:update', (_event, id: string, projectId: string, data: Partial<ScopeItem>) => {
    const db = getDb()
    const now = new Date().toISOString()

    // R1 强规则：切换为 delivered 时，必须已有至少 1 条证据
    if (data.status === 'delivered') {
      const evidenceCount = (db.prepare(
        `SELECT COUNT(*) as cnt FROM evidence WHERE scope_item_id = ? AND project_id = ?`
      ).get(id, projectId) as { cnt: number }).cnt

      if (!canMarkDelivered(evidenceCount)) {
        return { success: false, error: R1_ERROR_ZH, code: R1_CODE }
      }
    }

    if (data.status && !VALID_SCOPE_STATUSES.includes(data.status)) {
      return { success: false, error: `非法 status 值：${data.status}` }
    }

    const allowed = ['title', 'contract_ref', 'acceptance', 'status', 'notes']
    const fields = Object.keys(data).filter(k => allowed.includes(k))
    if (fields.length === 0) return { success: false, error: '没有可更新的字段' }

    const setClauses = [...fields.map(f => `${f} = @${f}`), 'updated_at = @updated_at'].join(', ')
    db.prepare(`UPDATE scope_items SET ${setClauses} WHERE id = @id AND project_id = @project_id`)
      .run({ ...data, id, project_id: projectId, updated_at: now })

    return { success: true }
  })

  // ── scope_item:delete ─────────────────────────────────────────────────
  // 删除条目，ON DELETE CASCADE 会自动删除其关联证据
  ipcMain.handle('scope_item:delete', (_event, id: string, projectId: string) => {
    const db = getDb()
    db.prepare(`DELETE FROM scope_items WHERE id = ? AND project_id = ?`).run(id, projectId)
    return { success: true }
  })
}
