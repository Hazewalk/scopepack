/**
 * 共享类型定义
 *
 * 此文件被 Main 进程、Preload 和 Renderer 三方共同引用。
 * 定义了跨进程通信所用的所有数据结构，是类型安全的基础。
 *
 * 命名约定：与数据库字段保持 snake_case 一致，方便直接映射。
 */

// ── 枚举 ──────────────────────────────────────────────────────────────────

/** 范围条目状态 */
export type ScopeStatus =
  | 'not_started'
  | 'in_progress'
  | 'delivered'
  | 'deferred'
  | 'out_of_scope'

/** 证据用途分类 */
export type EvidencePurpose = 'source' | 'deploy_script' | 'docs' | 'proof' | 'other'

/** 导出形式 */
export type ExportAs = 'folder' | 'zip'

// ── 数据模型 ──────────────────────────────────────────────────────────────

/** 项目 */
export interface Project {
  id: string
  client_name: string
  project_name: string
  live_url: string | null
  staging_url: string | null
  vendor_name: string | null
  vendor_email: string | null
  env_requirements: string | null
  deploy_steps: string | null
  accept_env: string | null
  version_rule: string
  created_at: string
  updated_at: string
  archived: number  // 0 | 1（SQLite 无 boolean）
}

/** 范围条目 */
export interface ScopeItem {
  id: string
  project_id: string
  title: string
  contract_ref: string | null
  acceptance: string | null
  status: ScopeStatus
  notes: string | null
  source_id: string | null
  import_batch_id: string | null
  import_row: number | null
  created_at: string
  updated_at: string
}

/** 附带证据数量的范围条目（列表视图用） */
export interface ScopeItemWithCount extends ScopeItem {
  evidence_count: number
}

/** 附带证据数组的范围条目（工作台/导出用） */
export interface ScopeItemWithEvidence extends ScopeItem {
  evidence_json?: string  // SQLite json_group_array 返回的 JSON 字符串
  evidence_list?: Evidence[]
}

/** 证据 */
export interface Evidence {
  id: string
  scope_item_id: string
  project_id: string
  type: 'file' | 'folder'
  path: string
  purpose: EvidencePurpose
  mtime: string | null
  size_bytes: number | null
  sha256: string | null
  created_at: string
}

/** 导出选项（用户在导出弹窗中配置） */
export interface ExportOptions {
  version: string         // 如 "v1.0.0"
  output_path: string     // 用户选择的输出目录
  export_as: ExportAs
  compute_hashes: boolean
}

/** 导出历史记录（列表视图，不含完整快照） */
export interface ExportHistoryItem {
  id: string
  project_id: string
  version: string
  exported_at: string
  output_path: string
  export_as: ExportAs
  compute_hashes: number
  stats: ExportStats
}

/** 历史列表条目别名（Renderer / Preload 共用） */
export type ExportHistoryListItem = ExportHistoryItem

/** 导出统计 */
export interface ExportStats {
  total_scope_count: number
  delivered_count: number
  evidence_count_total: number
  files_count_total: number
  errors_count: number
  warnings_count: number
  /** 本机不存在的证据路径数量（导出时跳过复制） */
  missing_evidence_paths?: number
}

// ── CSV 导入类型（preload/main/renderer 共用） ─────────────────────────────

export interface ImportIssue {
  row: number
  field: string
  message: string
}

export interface ParsedRow {
  row: number
  id: string
  title: string
  contract_ref: string
  acceptance: string
  status: ScopeStatus
}

export interface ParseResult {
  rows: ParsedRow[]
  errors: ImportIssue[]
  warnings: ImportIssue[]
}

/** 选择 CSV 文件并解析后的结果 */
export interface CsvPickResult extends ParseResult {
  fileName: string
}

// ── Preflight 类型（preload/main/renderer 共用） ───────────────────────────

export interface PreflightIssue {
  code: string
  message_zh_cn: string
  message_en_us: string
  affected_item_ids: string[]
}

export interface PreflightResult {
  must_fix: PreflightIssue[]
  recommended: PreflightIssue[]
  can_export: boolean
}
