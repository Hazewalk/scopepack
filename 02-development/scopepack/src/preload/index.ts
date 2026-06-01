/**
 * Preload 脚本（contextBridge 桥接层）
 *
 * 这是 Renderer（React）与 Main（Node.js）之间的唯一合法通道。
 *
 * 安全原则：
 *   - 通过 contextBridge.exposeInMainWorld 将 IPC 调用封装为 Promise 函数
 *   - Renderer 只能调用这里明确暴露的函数，无法直接访问 Node.js/Electron API
 *   - 所有暴露的函数都有完整 TypeScript 类型（在 window.d.ts 中声明）
 *
 * 命名空间：window.scopepack
 *   访问示例：window.scopepack.project.list()
 */

import { contextBridge, ipcRenderer } from 'electron'
import type {
  Project, ScopeItem, Evidence, ExportOptions,
  EvidencePurpose, ScopeStatus,
  ParseResult, ParsedRow, PreflightResult, ExportHistoryListItem
} from './api-types'

/** 封装 ipcRenderer.invoke 的辅助函数，减少重复代码 */
const invoke = <T>(channel: string, ...args: unknown[]): Promise<T> =>
  ipcRenderer.invoke(channel, ...args)

const api = {
  // ── 项目 ────────────────────────────────────────────────────────────
  project: {
    list: (includeArchived?: boolean) =>
      invoke<Project[]>('project:list', includeArchived),
    get: (id: string) =>
      invoke<Project | null>('project:get', id),
    create: (data: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'archived'>) =>
      invoke<Project>('project:create', data),
    update: (id: string, data: Partial<Project>) =>
      invoke<Project>('project:update', id, data),
    archive: (id: string, archived: boolean) =>
      invoke<{ success: boolean }>('project:archive', id, archived),
    delete: (id: string) =>
      invoke<{ success: boolean }>('project:delete', id)
  },

  // ── 范围条目 ─────────────────────────────────────────────────────────
  scopeItem: {
    list: (projectId: string) =>
      invoke<(ScopeItem & { evidence_count: number })[]>('scope_item:list', projectId),
    get: (id: string, projectId: string) =>
      invoke<ScopeItem | null>('scope_item:get', id, projectId),
    create: (data: Omit<ScopeItem, 'created_at' | 'updated_at'>) =>
      invoke<{ success: boolean; error?: string }>('scope_item:create', data),
    update: (id: string, projectId: string, data: Partial<ScopeItem>) =>
      invoke<{ success: boolean; error?: string; code?: string }>('scope_item:update', id, projectId, data),
    delete: (id: string, projectId: string) =>
      invoke<{ success: boolean }>('scope_item:delete', id, projectId)
  },

  // ── 证据 ─────────────────────────────────────────────────────────────
  evidence: {
    list: (scopeItemId: string, projectId: string) =>
      invoke<Evidence[]>('evidence:list', scopeItemId, projectId),
    add: (data: { scope_item_id: string; project_id: string; type: 'file' | 'folder'; path: string; purpose: EvidencePurpose }) =>
      invoke<{ success: boolean; id?: string; pathExists?: boolean; error?: string }>('evidence:add', data),
    remove: (evidenceId: string) =>
      invoke<{ success: boolean }>('evidence:remove', evidenceId),
    check: (projectId: string) =>
      invoke<{ id: string; path: string; exists: boolean }[]>('evidence:check', projectId)
  },

  // 避免使用保留字 import/export 作为属性名（部分环境下 contextBridge 克隆会异常）
  importCsv: {
    parseCsv: (csvText: string) =>
      invoke<ParseResult>('import:parse_csv', csvText),
    commit: (projectId: string, rows: ParsedRow[]) =>
      invoke<{ success: boolean; imported: number; duplicates: number; batchId: string }>('import:commit', projectId, rows)
  },

  exportPack: {
    chooseDir: () =>
      invoke<string | null>('export:choose_dir'),
    chooseFile: () =>
      invoke<string | null>('export:choose_file'),
    chooseFolder: () =>
      invoke<string | null>('export:choose_folder'),
    package: (projectId: string, options: ExportOptions) =>
      invoke<{ success: boolean; outputPath?: string; recordId?: string; stats?: any; error?: string }>('export:package', projectId, options)
  },

  // ── Preflight ─────────────────────────────────────────────────────────
  preflight: {
    run: (projectId: string) =>
      invoke<PreflightResult>('preflight:run', projectId)
  },

  // ── 文档预览 ──────────────────────────────────────────────────────────
  docs: {
    generate: (projectId: string) =>
      invoke<{ success: boolean; docs?: Record<string, string>; error?: string }>('docs:generate', projectId)
  },

  // ── 历史 ──────────────────────────────────────────────────────────────
  history: {
    list: (projectId: string) =>
      invoke<ExportHistoryListItem[]>('history:list', projectId),
    get: (recordId: string) =>
      invoke<any>('history:get', recordId),
    openDir: (outputPath: string) =>
      invoke<{ success: boolean }>('history:open_dir', outputPath)
  }
}

// 将 api 暴露到渲染进程的 window.scopepack 命名空间
contextBridge.exposeInMainWorld('scopepack', api)

// 导出类型，供 window.d.ts 全局声明使用
export type ScopePackAPI = typeof api
