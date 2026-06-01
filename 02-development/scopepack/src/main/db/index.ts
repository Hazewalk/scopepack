/**
 * 数据库连接与初始化模块
 *
 * 职责：
 *   1. 在 Electron userData 目录下打开（或创建）SQLite 数据库文件
 *   2. 开启 WAL 模式（提升并发读写性能，避免数据库锁死）
 *   3. 执行建表 DDL（幂等，IF NOT EXISTS）
 *   4. 导出单例 db 实例供所有 IPC 处理器使用
 *
 * 数据库文件位置（由 Electron 管理，用户无需关心）：
 *   Windows: C:\Users\{user}\AppData\Roaming\ScopePack\scopepack.db
 *   macOS:   ~/Library/Application Support/ScopePack/scopepack.db
 */

import Database from 'better-sqlite3'
import { app } from 'electron'
import path from 'path'
import fs from 'fs'
import { runMigrations } from './migrations'

let db: Database.Database

/**
 * 初始化数据库，应在 app.ready 后、BrowserWindow 创建前调用
 */
export function initDatabase(): Database.Database {
  const userDataPath = app.getPath('userData')

  // 确保 userData 目录存在（首次运行时 Electron 会自动创建，但防御性检查无害）
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true })
  }

  const dbPath = path.join(userDataPath, 'scopepack.db')

  db = new Database(dbPath)

  // WAL 模式：写操作不锁定读操作，适合桌面应用的并发场景
  db.pragma('journal_mode = WAL')

  // 外键约束：SQLite 默认不启用，需手动开启以保证 evidence -> scope_items 引用完整性
  db.pragma('foreign_keys = ON')

  // 执行数据库版本迁移（建表 + schema 升级）
  runMigrations(db)

  return db
}

/**
 * 获取已初始化的数据库单例
 * 在 initDatabase() 之前调用会抛出错误
 */
export function getDb(): Database.Database {
  if (!db) {
    throw new Error('[DB] 数据库尚未初始化，请先调用 initDatabase()')
  }
  return db
}
