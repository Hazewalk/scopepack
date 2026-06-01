/**
 * Zustand Store：UI 全局状态
 *
 * 管理纯 UI 层面的状态（不涉及业务数据）：
 *   - 当前页面路由
 *   - 模态框开关（导出、导入预览）
 *   - 新建项目向导步骤
 *   - Toast/通知队列
 */

import { create } from 'zustand'
import type { PageName, WizardStep } from '@renderer/types'

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
}

interface UIState {
  // ── 路由 ──────────────────────────────────────────────────────────────
  currentPage: PageName
  navigateTo: (page: PageName) => void

  // ── 模态框 ────────────────────────────────────────────────────────────
  isExportModalOpen: boolean
  isImportPreviewOpen: boolean
  isPreflightOpen: boolean
  openExportModal: () => void
  closeExportModal: () => void
  openImportPreview: () => void
  closeImportPreview: () => void
  openPreflight: () => void
  closePreflight: () => void

  // ── 新建项目向导 ──────────────────────────────────────────────────────
  wizardStep: WizardStep
  setWizardStep: (step: WizardStep) => void

  // ── Toast 通知 ────────────────────────────────────────────────────────
  toasts: ToastMessage[]
  addToast: (type: ToastMessage['type'], message: string) => void
  removeToast: (id: string) => void
}

export const useUIStore = create<UIState>((set) => ({
  currentPage: 'startup',
  navigateTo: (page) => set({ currentPage: page }),

  isExportModalOpen: false,
  isImportPreviewOpen: false,
  isPreflightOpen: false,
  openExportModal: () => set({ isExportModalOpen: true }),
  closeExportModal: () => set({ isExportModalOpen: false }),
  openImportPreview: () => set({ isImportPreviewOpen: true }),
  closeImportPreview: () => set({ isImportPreviewOpen: false }),
  openPreflight: () => set({ isPreflightOpen: true }),
  closePreflight: () => set({ isPreflightOpen: false }),

  wizardStep: 1,
  setWizardStep: (step) => set({ wizardStep: step }),

  toasts: [],
  addToast: (type, message) => {
    const id = `toast-${Date.now()}-${Math.random()}`
    set(state => ({ toasts: [...state.toasts, { id, type, message }] }))
    // Toast 自动 4 秒后消失
    setTimeout(() => {
      set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }))
    }, 4000)
  },
  removeToast: (id) =>
    set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }))
}))
