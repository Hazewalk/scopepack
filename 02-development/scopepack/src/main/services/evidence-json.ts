/**
 * 解析 scope_items 查询中的 evidence_json 字段（json_group_array 结果）
 */

export interface EvidenceRow {
  id: string | null
  type: string
  path: string
  purpose: string
  mtime?: string | null
  size_bytes?: number | null
}

export function parseEvidenceJson(raw: string | unknown): EvidenceRow[] {
  if (typeof raw !== 'string') return []
  try {
    const list = JSON.parse(raw) as EvidenceRow[]
    return Array.isArray(list) ? list.filter(e => e.id != null) : []
  } catch {
    return []
  }
}
