/**
 * 数据库迁移管理
 *
 * 策略：版本号手动管理（简单可控，避免引入额外迁移框架）
 *   - user_version pragma 存储当前 schema 版本号
 *   - 每次 initDatabase 时按版本号顺序执行尚未执行的 migration
 *   - 每个 migration 包含在单个事务中，失败则回滚
 *
 * 添加新 migration 时：
 *   1. 在 MIGRATIONS 数组末尾追加新对象（version 递增，不可修改已有项）
 *   2. 更新 LATEST_VERSION 常量
 */

import type Database from 'better-sqlite3'

const LATEST_VERSION = 1

/** Migration 定义 */
interface Migration {
  version: number
  description: string
  /** 返回要执行的 SQL 语句数组 */
  up: string[]
}

const MIGRATIONS: Migration[] = [
  {
    version: 1,
    description: 'V0.1 初始 Schema：projects / scope_items / evidence / export_history',
    up: [
      // ── 项目表 ──────────────────────────────────────────────────────────
      // 每个项目对应一个客户-项目组合，包含交付所需的元信息（上线地址、供应商等）
      `CREATE TABLE IF NOT EXISTS projects (
        id            TEXT PRIMARY KEY,        -- UUID，由应用生成
        client_name   TEXT NOT NULL,           -- 客户名
        project_name  TEXT NOT NULL,           -- 项目名
        live_url      TEXT,                    -- 上线地址（可选）
        staging_url   TEXT,                    -- 预发环境地址（可选）
        vendor_name   TEXT,                    -- 供应商/自由职业者姓名
        vendor_email  TEXT,                    -- 供应商邮件
        env_requirements TEXT,                 -- 环境要求（用于文档填充）
        deploy_steps  TEXT,                    -- 部署步骤说明
        accept_env    TEXT,                    -- 验收环境说明
        version_rule  TEXT DEFAULT 'semver',   -- 版本号规则（V0.1 固定 semver）
        created_at    TEXT NOT NULL,           -- ISO 8601
        updated_at    TEXT NOT NULL,
        archived      INTEGER DEFAULT 0        -- 0=active, 1=archived
      )`,

      // ── 范围条目表 ─────────────────────────────────────────────────────
      // 每条对应合同中的一个功能点/交付点
      // 主键为复合键 (id, project_id)：允许不同项目复用相同的条目编号（如 S-001）
      `CREATE TABLE IF NOT EXISTS scope_items (
        id            TEXT NOT NULL,           -- 用户定义（如 S-001）
        project_id    TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        title         TEXT NOT NULL,
        contract_ref  TEXT,                    -- 合同引用，允许 ";" 分隔多条
        acceptance    TEXT,                    -- 验收标准，允许 ";" 分隔多条
        status        TEXT NOT NULL DEFAULT 'not_started',
        notes         TEXT,
        source_id     TEXT,                    -- 导入副本时的原始 id（追溯用）
        import_batch_id TEXT,                  -- 批量导入的批次 UUID
        import_row    INTEGER,                 -- CSV 导入时的行号（从 1 计）
        created_at    TEXT NOT NULL,
        updated_at    TEXT NOT NULL,
        PRIMARY KEY (id, project_id)
      )`,

      // ── 证据表 ─────────────────────────────────────────────────────────
      // 记录绑定到某个 scope item 的本地文件/目录路径
      // 注意：路径仅为引用，应用不复制或管理本地文件
      `CREATE TABLE IF NOT EXISTS evidence (
        id            TEXT PRIMARY KEY,        -- UUID
        scope_item_id TEXT NOT NULL,
        project_id    TEXT NOT NULL,
        type          TEXT NOT NULL,           -- 'file' | 'folder'
        path          TEXT NOT NULL,           -- 本机绝对路径
        purpose       TEXT NOT NULL DEFAULT 'other', -- source|deploy_script|docs|proof|other
        mtime         TEXT,                    -- 文件最后修改时间（ISO 8601）
        size_bytes    INTEGER,
        sha256        TEXT,                    -- 可选：导出时计算
        created_at    TEXT NOT NULL,
        FOREIGN KEY (scope_item_id, project_id) REFERENCES scope_items(id, project_id) ON DELETE CASCADE
      )`,

      // ── 导出历史表 ────────────────────────────────────────────────────
      // 每次导出操作记录一条，存储完整快照（范围条目+Preflight结果）
      // stats_json / preflight_json / scope_snapshot_json 存为 JSON 字符串
      `CREATE TABLE IF NOT EXISTS export_history (
        id                   TEXT PRIMARY KEY,  -- UUID（即 DELIVERY_RECORD.record_id）
        project_id           TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        version              TEXT NOT NULL,     -- 如 "v1.0.0"
        exported_at          TEXT NOT NULL,     -- ISO 8601
        output_path          TEXT NOT NULL,     -- 本机导出路径
        export_as            TEXT NOT NULL,     -- 'folder' | 'zip'
        compute_hashes       INTEGER DEFAULT 0, -- 0=false, 1=true
        stats_json           TEXT NOT NULL,     -- 统计数据 JSON
        preflight_json       TEXT NOT NULL,     -- Preflight 检查结果 JSON
        scope_snapshot_json  TEXT NOT NULL      -- 导出时 scope_items 完整快照 JSON
      )`,

      // ── 索引 ──────────────────────────────────────────────────────────
      // scope_items 按 project_id 查询是最常见操作，建立索引提升性能
      `CREATE INDEX IF NOT EXISTS idx_scope_items_project ON scope_items(project_id)`,
      `CREATE INDEX IF NOT EXISTS idx_evidence_scope_item ON evidence(scope_item_id, project_id)`,
      `CREATE INDEX IF NOT EXISTS idx_export_history_project ON export_history(project_id)`
    ]
  }
]

/**
 * 执行所有尚未应用的 migrations
 * @param db better-sqlite3 数据库实例
 */
export function runMigrations(db: Database.Database): void {
  const currentVersion = (db.pragma('user_version', { simple: true }) as number) ?? 0

  const pending = MIGRATIONS.filter(m => m.version > currentVersion)

  if (pending.length === 0) {
    console.log(`[DB] Schema 已是最新版本 (v${currentVersion})`)
    return
  }

  for (const migration of pending) {
    console.log(`[DB] 执行 migration v${migration.version}：${migration.description}`)

    // 将每个 migration 包裹在事务中，保证原子性
    const runMigration = db.transaction(() => {
      for (const sql of migration.up) {
        db.exec(sql)
      }
      // 更新 user_version
      db.pragma(`user_version = ${migration.version}`)
    })

    runMigration()
    console.log(`[DB] Migration v${migration.version} 完成`)
  }

  console.log(`[DB] Schema 升级完成：v${currentVersion} → v${LATEST_VERSION}`)
}
