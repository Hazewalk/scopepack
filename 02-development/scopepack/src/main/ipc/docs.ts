/**
 * IPC 频道：docs:generate
 *
 * 触发 Mustache 文档预览生成（不写入磁盘，仅返回渲染后的字符串）。
 * 映射工作台右侧面板的"Generate Docs"按钮调用此频道。
 *
 * 实际文档写入磁盘发生在导出阶段（export:package），此处只做预览。
 */

import { ipcMain } from 'electron'
import { getDb } from '../db'
import { generateAllDocs } from '../services/document-generator'

export function registerDocsHandlers(): void {
  // ── docs:generate ─────────────────────────────────────────────────────
  // 生成当前项目所有文档的预览内容（不写文件）
  // 返回 { 'README.zh-CN': string, 'README.en-US': string, ... }
  ipcMain.handle('docs:generate', async (_event, projectId: string) => {
    const db = getDb()

    const project = db.prepare(`SELECT * FROM projects WHERE id = ?`).get(projectId)
    if (!project) return { success: false, error: '项目不存在' }

    const scopeItems = db.prepare(`
      SELECT s.*, json_group_array(json_object(
        'id', e.id, 'type', e.type, 'path', e.path,
        'purpose', e.purpose, 'mtime', e.mtime, 'size_bytes', e.size_bytes
      )) as evidence_json
      FROM scope_items s
      LEFT JOIN evidence e ON e.scope_item_id = s.id AND e.project_id = s.project_id
      WHERE s.project_id = ?
      GROUP BY s.id, s.project_id
    `).all(projectId)

    const docs = await generateAllDocs(project as any, scopeItems as any)
    return { success: true, docs }
  })
}
