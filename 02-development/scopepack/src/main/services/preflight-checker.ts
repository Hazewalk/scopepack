/**
 * Preflight 检查服务
 *
 * 从 IPC 层抽出，方便在 export:package 流程中复用（导出前自动运行检查）。
 * IPC 层的 preflight:run 也会调用这里的函数，保证行为一致。
 */

import type Database from 'better-sqlite3'
import type { PreflightIssue, PreflightResult } from '../../preload/api-types'
import { canMarkDelivered } from './scope-rules'

export function runPreflightCheck(db: Database.Database, projectId: string): PreflightResult {
  const items = db.prepare(`
    SELECT s.id, s.status, s.acceptance, s.contract_ref,
           COUNT(e.id) AS evidence_count
    FROM scope_items s
    LEFT JOIN evidence e ON e.scope_item_id = s.id AND e.project_id = s.project_id
    WHERE s.project_id = ?
    GROUP BY s.id, s.project_id
  `).all(projectId) as {
    id: string; status: string; acceptance: string | null;
    contract_ref: string | null; evidence_count: number
  }[]

  const must_fix: PreflightIssue[] = []
  const recommended: PreflightIssue[] = []

  const r1Items = items.filter(i => i.status === 'delivered' && !canMarkDelivered(i.evidence_count))
  if (r1Items.length > 0) {
    must_fix.push({
      code: 'DELIVERED_MISSING_EVIDENCE',
      message_zh_cn: `以下条目状态为"已交付"但未绑定任何证据`,
      message_en_us: `The following items are marked "delivered" but have no evidence attached`,
      affected_item_ids: r1Items.map(i => i.id)
    })
  }

  const r2Items = items.filter(i => !i.acceptance || i.acceptance.trim() === '')
  if (r2Items.length > 0) {
    recommended.push({
      code: 'MISSING_ACCEPTANCE',
      message_zh_cn: `以下条目缺少验收标准`,
      message_en_us: `The following items are missing acceptance criteria`,
      affected_item_ids: r2Items.map(i => i.id)
    })
  }

  const r3Items = items.filter(i => !i.contract_ref || i.contract_ref.trim() === '')
  if (r3Items.length > 0) {
    recommended.push({
      code: 'MISSING_CONTRACT_REF',
      message_zh_cn: `以下条目缺少合同引用`,
      message_en_us: `The following items are missing contract references`,
      affected_item_ids: r3Items.map(i => i.id)
    })
  }

  return { must_fix, recommended, can_export: must_fix.length === 0 }
}
