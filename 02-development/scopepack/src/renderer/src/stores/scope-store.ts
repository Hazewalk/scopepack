/**
 * Zustand Store：范围条目 + 证据状态
 *
 * 管理：
 *   - 当前项目的所有 scope items（含证据数量）
 *   - 当前选中的 scope item（映射工作台用）
 *   - 当前选中条目的证据列表
 *   - 证据路径有效性检查结果
 *   - Preflight 检查结果
 */

import { create } from 'zustand'
import { getScopepackApi } from '@renderer/lib/scopepack'
import type { ScopeItem, Evidence, PreflightResult, EvidencePathCheck } from '@renderer/types'

type ScopeItemWithCount = ScopeItem & { evidence_count: number }

interface ScopeState {
  // ── 状态 ──────────────────────────────────────────────────────────────
  items: ScopeItemWithCount[]
  selectedItemId: string | null
  evidence: Evidence[]                    // 当前选中条目的证据列表
  pathChecks: EvidencePathCheck[]         // 证据路径有效性
  preflight: PreflightResult | null
  isLoading: boolean
  error: string | null

  // ── 动作 ──────────────────────────────────────────────────────────────
  loadItems: (projectId: string) => Promise<void>
  selectItem: (id: string | null, projectId: string) => Promise<void>
  createItem: (data: Omit<ScopeItem, 'created_at' | 'updated_at'>) => Promise<{ success: boolean; error?: string }>
  updateItem: (id: string, projectId: string, data: Partial<ScopeItem>) => Promise<{ success: boolean; error?: string; code?: string }>
  deleteItem: (id: string, projectId: string) => Promise<void>
  addEvidence: (data: { scope_item_id: string; project_id: string; type: 'file' | 'folder'; path: string; purpose: any }) => Promise<{ success: boolean; error?: string }>
  removeEvidence: (evidenceId: string) => Promise<void>
  checkPaths: (projectId: string) => Promise<void>
  runPreflight: (projectId: string) => Promise<void>
  clearError: () => void
}

export const useScopeStore = create<ScopeState>((set, get) => ({
  items: [],
  selectedItemId: null,
  evidence: [],
  pathChecks: [],
  preflight: null,
  isLoading: false,
  error: null,

  loadItems: async (projectId) => {
    set({ isLoading: true, error: null })
    try {
      const items = await getScopepackApi().scopeItem.list(projectId)
      set({ items, isLoading: false })
    } catch (err) {
      set({ error: String(err), isLoading: false })
    }
  },

  selectItem: async (id, projectId) => {
    set({ selectedItemId: id })
    if (!id) {
      set({ evidence: [] })
      return
    }
    const evidence = await getScopepackApi().evidence.list(id, projectId)
    set({ evidence })
  },

  createItem: async (data) => {
    const result = await getScopepackApi().scopeItem.create(data)
    if (result.success) {
      await get().loadItems(data.project_id)
    }
    return result
  },

  updateItem: async (id, projectId, data) => {
    const result = await getScopepackApi().scopeItem.update(id, projectId, data)
    if (!result.success) return result

    set(state => ({
      items: state.items.map(item =>
        item.id === id && item.project_id === projectId ? { ...item, ...data } : item
      )
    }))
    return result
  },

  deleteItem: async (id, projectId) => {
    await getScopepackApi().scopeItem.delete(id, projectId)
    set(state => ({
      items: state.items.filter(i => !(i.id === id && i.project_id === projectId)),
      selectedItemId: state.selectedItemId === id ? null : state.selectedItemId,
      evidence: state.selectedItemId === id ? [] : state.evidence
    }))
  },

  addEvidence: async (data) => {
    const result = await getScopepackApi().evidence.add(data)
    if (result.success) {
      // 重新加载当前条目的证据列表
      const evidence = await getScopepackApi().evidence.list(data.scope_item_id, data.project_id)
      set({ evidence })
      // 更新列表中该条目的证据计数
      set(state => ({
        items: state.items.map(item =>
          item.id === data.scope_item_id && item.project_id === data.project_id
            ? { ...item, evidence_count: evidence.length }
            : item
        )
      }))
    }
    return result
  },

  removeEvidence: async (evidenceId) => {
    await getScopepackApi().evidence.remove(evidenceId)
    set(state => {
      const nextEvidence = state.evidence.filter(e => e.id !== evidenceId)
      const selectedId = state.selectedItemId
      return {
        evidence: nextEvidence,
        items: selectedId
          ? state.items.map(item =>
              item.id === selectedId
                ? { ...item, evidence_count: nextEvidence.length }
                : item
            )
          : state.items
      }
    })
  },

  checkPaths: async (projectId) => {
    const checks = await getScopepackApi().evidence.check(projectId)
    set({ pathChecks: checks })
  },

  runPreflight: async (projectId) => {
    const result = await getScopepackApi().preflight.run(projectId)
    set({ preflight: result })
  },

  clearError: () => set({ error: null })
}))
