/**
 * IPC 频道：project:*
 *
 * 处理项目的增删查改与归档操作。
 * 频道命名约定：`{资源}:{动作}`，使用 snake_case。
 *
 * 频道列表：
 *   project:list     → 获取全部项目（含归档状态过滤）
 *   project:get      → 按 id 获取单个项目
 *   project:create   → 新建项目（自动生成 UUID、时间戳、空 scope.csv）
 *   project:update   → 更新项目字段
 *   project:archive  → 归档/取消归档项目
 *   project:delete   → 永久删除项目及其所有数据（级联）
 */

import { ipcMain } from 'electron'
import { randomUUID } from 'crypto'
import { getDb } from '../db'
import type { Project } from '../../preload/api-types'

export function registerProjectHandlers(): void {
  // ── project:list ─────────────────────────────────────────────────────
  // 返回所有活跃项目（默认排除已归档），按最近更新时间倒序
  ipcMain.handle('project:list', (_event, includeArchived = false) => {
    const db = getDb()
    const sql = includeArchived
      ? `SELECT * FROM projects ORDER BY updated_at DESC`
      : `SELECT * FROM projects WHERE archived = 0 ORDER BY updated_at DESC`
    return db.prepare(sql).all()
  })

  // ── project:get ──────────────────────────────────────────────────────
  ipcMain.handle('project:get', (_event, id: string) => {
    const db = getDb()
    return db.prepare(`SELECT * FROM projects WHERE id = ?`).get(id) ?? null
  })

  // ── project:create ───────────────────────────────────────────────────
  // 新建项目并返回完整项目对象（含自动生成的 id 与时间戳）
  ipcMain.handle('project:create', (_event, data: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'archived'>) => {
    const db = getDb()
    const now = new Date().toISOString()
    const id = randomUUID()

    db.prepare(`
      INSERT INTO projects (id, client_name, project_name, live_url, staging_url,
        vendor_name, vendor_email, env_requirements, deploy_steps, accept_env,
        version_rule, created_at, updated_at, archived)
      VALUES (@id, @client_name, @project_name, @live_url, @staging_url,
        @vendor_name, @vendor_email, @env_requirements, @deploy_steps, @accept_env,
        @version_rule, @created_at, @updated_at, 0)
    `).run({ ...data, id, version_rule: data.version_rule ?? 'semver', created_at: now, updated_at: now })

    return db.prepare(`SELECT * FROM projects WHERE id = ?`).get(id)
  })

  // ── project:update ───────────────────────────────────────────────────
  // 更新指定字段，自动刷新 updated_at
  ipcMain.handle('project:update', (_event, id: string, data: Partial<Project>) => {
    const db = getDb()
    const now = new Date().toISOString()

    // 动态构建 SET 子句，只更新传入的字段（不允许更新 id/created_at）
    const allowed = ['client_name', 'project_name', 'live_url', 'staging_url',
      'vendor_name', 'vendor_email', 'env_requirements', 'deploy_steps',
      'accept_env', 'version_rule']
    const fields = Object.keys(data).filter(k => allowed.includes(k))

    if (fields.length === 0) return { success: false, error: '没有可更新的字段' }

    const setClauses = [...fields.map(f => `${f} = @${f}`), 'updated_at = @updated_at'].join(', ')
    db.prepare(`UPDATE projects SET ${setClauses} WHERE id = @id`)
      .run({ ...data, id, updated_at: now })

    return db.prepare(`SELECT * FROM projects WHERE id = ?`).get(id)
  })

  // ── project:archive ──────────────────────────────────────────────────
  // 切换归档状态（archived=1 则归档，archived=0 则恢复）
  ipcMain.handle('project:archive', (_event, id: string, archived: boolean) => {
    const db = getDb()
    db.prepare(`UPDATE projects SET archived = ?, updated_at = ? WHERE id = ?`)
      .run(archived ? 1 : 0, new Date().toISOString(), id)
    return { success: true }
  })

  // ── project:delete ───────────────────────────────────────────────────
  // 永久删除项目及其关联的 scope_items / evidence / export_history（ON DELETE CASCADE）
  ipcMain.handle('project:delete', (_event, id: string) => {
    const db = getDb()
    db.prepare(`DELETE FROM projects WHERE id = ?`).run(id)
    return { success: true }
  })
}
