/**
 * Renderer 前端类型定义
 *
 * 重新导出 preload/api-types 中的共享类型，并定义前端专用的 UI 类型。
 * Renderer 通过此文件统一导入所有类型，避免跨进程相对路径引用。
 */

import type { ScopeStatus } from '../../../preload/api-types'

// 重新导出共享类型，让 Renderer 代码不需要 ../../preload 路径
export type {
  Project,
  ScopeItem,
  ScopeItemWithCount,
  ScopeItemWithEvidence,
  Evidence,
  ExportOptions,
  ExportStats,
  ScopeStatus,
  EvidencePurpose,
  ExportAs,
  ExportHistoryListItem,
  ParseResult,
  ParsedRow,
  CsvPickResult,
  ImportIssue,
  PreflightIssue,
  PreflightResult
} from '../../../preload/api-types'

/** 路由页面名称 */
export type PageName =
  | 'startup'
  | 'new-project'
  | 'scope-items'
  | 'mapping-workbench'
  | 'history'

/** 新建项目向导步骤 */
export type WizardStep = 1 | 2 | 3

/** 证据路径有效性检查结果 */
export interface EvidencePathCheck {
  id: string
  path: string
  exists: boolean
}

/** 状态下拉选项（与 ScopeStatus 一致） */
export const SCOPE_STATUS_OPTIONS = [
  'not_started',
  'in_progress',
  'delivered',
  'deferred',
  'out_of_scope'
] as const satisfies readonly ScopeStatus[]

/** 状态标签映射（UI 显示用） */
export const SCOPE_STATUS_LABELS: Record<string, { zh: string; en: string; color: string }> = {
  not_started: { zh: '未开始',   en: 'Not Started',   color: 'gray'   },
  in_progress: { zh: '进行中',   en: 'In Progress',   color: 'blue'   },
  delivered:   { zh: '已交付',   en: 'Delivered',     color: 'green'  },
  deferred:    { zh: '延期',     en: 'Deferred',      color: 'yellow' },
  out_of_scope:{ zh: '不在本次', en: 'Out of Scope',  color: 'red'    }
}

/** 证据用途标签映射（UI 显示用） */
export const EVIDENCE_PURPOSE_LABELS: Record<string, { zh: string; en: string }> = {
  source:        { zh: '源代码',     en: 'Source Code'     },
  deploy_script: { zh: '部署脚本',   en: 'Deploy Script'   },
  docs:          { zh: '文档',       en: 'Documentation'   },
  proof:         { zh: '验收证明',   en: 'Proof'           },
  other:         { zh: '其他',       en: 'Other'           }
}
