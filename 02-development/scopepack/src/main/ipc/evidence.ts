/**
 * IPC 频道：evidence:*
 *
 * 管理证据（Evidence）的绑定与解除。
 * 证据是本地文件或目录的引用，不复制文件本身。
 *
 * 频道列表：
 *   evidence:list    → 获取某 scope item 下所有证据
 *   evidence:add     → 绑定新证据（通过文件对话框选择后调用）
 *   evidence:remove  → 解除证据绑定（仅取消关联，不删除本地文件）
 *   evidence:check   → 批量检查证据路径是否仍然存在（用于路径失效提示）
 *
 * 安全规则：
 *   移除证据只删除数据库记录，绝不删除本地文件（避免数据丢失事故）
 */

import { ipcMain } from 'electron'
import { randomUUID } from 'crypto'
import fs from 'fs'
import { getDb } from '../db'
import type { Evidence, EvidencePurpose } from '../../preload/api-types'

const VALID_PURPOSES: EvidencePurpose[] = ['source', 'deploy_script', 'docs', 'proof', 'other']

export function registerEvidenceHandlers(): void {
  // ── evidence:list ─────────────────────────────────────────────────────
  ipcMain.handle('evidence:list', (_event, scopeItemId: string, projectId: string) => {
    const db = getDb()
    return db.prepare(`
      SELECT * FROM evidence
      WHERE scope_item_id = ? AND project_id = ?
      ORDER BY created_at ASC
    `).all(scopeItemId, projectId)
  })

  // ── evidence:add ──────────────────────────────────────────────────────
  // 绑定一条新证据记录
  // path 由 Renderer 通过 dialog.showOpenDialog（经 IPC 调用）获得
  ipcMain.handle('evidence:add', (_event, data: Omit<Evidence, 'id' | 'created_at'>) => {
    const db = getDb()

    if (!VALID_PURPOSES.includes(data.purpose)) {
      return { success: false, error: `非法 purpose 值：${data.purpose}` }
    }

    // 检查路径是否存在（给出警告，但仍允许绑定，因为文件可能是网络路径或临时不可用）
    const pathExists = fs.existsSync(data.path)
    if (!pathExists) {
      console.warn(`[Evidence] 路径不存在，但允许绑定（用户可能稍后恢复）：${data.path}`)
    }

    // 获取文件元信息（mtime, size_bytes）
    let mtime: string | null = null
    let size_bytes: number | null = null
    try {
      const stat = fs.statSync(data.path)
      mtime = stat.mtime.toISOString()
      size_bytes = stat.isFile() ? stat.size : null
    } catch {
      // 路径不存在时 statSync 会抛出，此处静默处理
    }

    const id = randomUUID()
    const now = new Date().toISOString()

    db.prepare(`
      INSERT INTO evidence (id, scope_item_id, project_id, type, path, purpose, mtime, size_bytes, sha256, created_at)
      VALUES (@id, @scope_item_id, @project_id, @type, @path, @purpose, @mtime, @size_bytes, NULL, @created_at)
    `).run({ ...data, id, mtime, size_bytes, created_at: now })

    return { success: true, id, pathExists }
  })

  // ── evidence:remove ───────────────────────────────────────────────────
  // 仅删除数据库中的绑定记录，绝不操作本地文件系统
  ipcMain.handle('evidence:remove', (_event, evidenceId: string) => {
    const db = getDb()
    db.prepare(`DELETE FROM evidence WHERE id = ?`).run(evidenceId)
    return { success: true }
  })

  // ── evidence:check ────────────────────────────────────────────────────
  // 批量检查证据路径是否存在，返回 { id, exists } 映射
  // 在打开映射工作台时调用，用于高亮失效路径
  ipcMain.handle('evidence:check', (_event, projectId: string) => {
    const db = getDb()
    const records = db.prepare(
      `SELECT id, path FROM evidence WHERE project_id = ?`
    ).all(projectId) as { id: string; path: string }[]

    return records.map(r => ({
      id: r.id,
      path: r.path,
      exists: fs.existsSync(r.path)
    }))
  })
}
