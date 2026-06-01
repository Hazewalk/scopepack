/**
 * 范围条目业务规则（R1 等）— Main 进程唯一实现，供 IPC / 导入 / Preflight 复用
 */

import type { ScopeStatus, ImportIssue } from '../../preload/api-types'

export const VALID_SCOPE_STATUSES: ScopeStatus[] = [
  'not_started', 'in_progress', 'delivered', 'deferred', 'out_of_scope'
]

export const R1_CODE = 'R1_DELIVERED_MISSING_EVIDENCE'
export const R1_ERROR_ZH = '规则 R1：切换为「已交付」前，请先绑定至少 1 个证据'

/** 是否允许标为已交付 */
export function canMarkDelivered(evidenceCount: number): boolean {
  return evidenceCount > 0
}

/** CSV 导入：无证据时不能落库为 delivered，统一降为 in_progress 并给出警告 */
export function normalizeImportStatus(
  status: ScopeStatus,
  lineNum: number
): { status: ScopeStatus; warning?: ImportIssue } {
  if (status !== 'delivered') return { status }
  return {
    status: 'in_progress',
    warning: {
      row: lineNum,
      field: 'status',
      message: '「已交付」须先绑定证据；本条将存为「进行中」，绑定后可在清单中修改状态'
    }
  }
}
