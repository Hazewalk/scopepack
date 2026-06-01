/**
 * Renderer 侧 ScopePack API 类型（与 preload 暴露结构一致，避免从 preload 源码拉取运行时依赖）
 */
import type {
  Project,
  ScopeItem,
  Evidence,
  ExportOptions,
  EvidencePurpose,
  ParseResult,
  ParsedRow,
  CsvPickResult,
  PreflightResult,
  ExportHistoryListItem
} from '../../../preload/api-types'

export interface ScopePackAPI {
  project: {
    list: (includeArchived?: boolean) => Promise<Project[]>
    get: (id: string) => Promise<Project | null>
    create: (data: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'archived'>) => Promise<Project>
    update: (id: string, data: Partial<Project>) => Promise<Project>
    archive: (id: string, archived: boolean) => Promise<{ success: boolean }>
    delete: (id: string) => Promise<{ success: boolean }>
  }
  scopeItem: {
    list: (projectId: string) => Promise<(ScopeItem & { evidence_count: number })[]>
    get: (id: string, projectId: string) => Promise<ScopeItem | null>
    create: (data: Omit<ScopeItem, 'created_at' | 'updated_at'>) => Promise<{ success: boolean; error?: string }>
    update: (id: string, projectId: string, data: Partial<ScopeItem>) => Promise<{ success: boolean; error?: string; code?: string }>
    delete: (id: string, projectId: string) => Promise<{ success: boolean }>
  }
  evidence: {
    list: (scopeItemId: string, projectId: string) => Promise<Evidence[]>
    add: (data: { scope_item_id: string; project_id: string; type: 'file' | 'folder'; path: string; purpose: EvidencePurpose }) => Promise<{ success: boolean; id?: string; pathExists?: boolean; error?: string }>
    remove: (evidenceId: string) => Promise<{ success: boolean }>
    check: (projectId: string) => Promise<{ id: string; path: string; exists: boolean }[]>
  }
  importCsv: {
    parseCsv: (csvText: string) => Promise<ParseResult>
    commit: (projectId: string, rows: ParsedRow[]) => Promise<{ success: boolean; imported: number; duplicates: number; batchId: string }>
  }
  exportPack: {
    chooseDir: () => Promise<string | null>
    chooseFile: () => Promise<string | null>
    chooseFolder: () => Promise<string | null>
    package: (projectId: string, options: ExportOptions) => Promise<{
      success: boolean
      outputPath?: string
      recordId?: string
      stats?: import('../../../preload/api-types').ExportStats
      missing_evidence_paths?: number
      error?: string
    }>
  }
  preflight: {
    run: (projectId: string) => Promise<PreflightResult>
  }
  docs: {
    generate: (projectId: string) => Promise<{ success: boolean; docs?: Record<string, string>; error?: string }>
  }
  history: {
    list: (projectId: string) => Promise<ExportHistoryListItem[]>
    get: (recordId: string) => Promise<unknown>
    openDir: (outputPath: string) => Promise<{ success: boolean }>
  }
}
