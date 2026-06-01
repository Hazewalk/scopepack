/**
 * IPC 频道：history:*
 *
 * 查询导出历史记录（只读，历史由 export:package 写入）。
 *
 * 频道列表：
 *   history:list      → 获取某项目的所有导出历史（最新在前）
 *   history:get       → 获取单条历史详情（含完整 scope 快照）
 *   history:open_dir  → 在系统文件管理器中打开导出目录
 */

import { ipcMain, shell } from 'electron'
import { getDb } from '../db'

export function registerHistoryHandlers(): void {
  // ── history:list ──────────────────────────────────────────────────────
  // 返回项目所有导出历史，stats_json 解析为对象方便前端直接使用
  ipcMain.handle('history:list', (_event, projectId: string) => {
    const db = getDb()
    const records = db.prepare(`
      SELECT id, project_id, version, exported_at, output_path, export_as,
             compute_hashes, stats_json
      FROM export_history
      WHERE project_id = ?
      ORDER BY exported_at DESC
    `).all(projectId) as any[]

    // 将 stats_json 字符串解析为对象（避免前端重复 JSON.parse）
    return records.map(r => ({
      ...r,
      stats: JSON.parse(r.stats_json)
    }))
  })

  // ── history:get ───────────────────────────────────────────────────────
  // 返回完整历史记录（含 preflight_json 和 scope_snapshot_json）
  ipcMain.handle('history:get', (_event, recordId: string) => {
    const db = getDb()
    const record = db.prepare(`SELECT * FROM export_history WHERE id = ?`).get(recordId) as any
    if (!record) return null

    return {
      ...record,
      stats: JSON.parse(record.stats_json),
      preflight: JSON.parse(record.preflight_json),
      scope_snapshot: JSON.parse(record.scope_snapshot_json)
    }
  })

  // ── history:open_dir ──────────────────────────────────────────────────
  // 在系统文件管理器（Explorer/Finder）中打开导出目录
  ipcMain.handle('history:open_dir', async (_event, outputPath: string) => {
    await shell.openPath(outputPath)
    return { success: true }
  })
}
