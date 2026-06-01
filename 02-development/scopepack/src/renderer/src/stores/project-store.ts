/**
 * Zustand Store：项目状态
 *
 * 管理：
 *   - 项目列表（启动页/最近项目）
 *   - 当前打开的项目
 *   - 加载状态与错误
 *
 * 设计原则：
 *   - Store 只负责状态存储与异步调用，不包含 UI 逻辑
 *   - 所有 IPC 调用通过 window.scopepack.project.* 完成
 */

import { create } from 'zustand'
import { getScopepackApi } from '@renderer/lib/scopepack'
import type { Project } from '@renderer/types'

interface ProjectState {
  // ── 状态 ──────────────────────────────────────────────────────────────
  projects: Project[]
  currentProject: Project | null
  isLoading: boolean
  error: string | null

  // ── 动作 ──────────────────────────────────────────────────────────────
  /** 加载所有活跃项目列表 */
  loadProjects: (includeArchived?: boolean) => Promise<void>
  /** 设置当前项目（打开项目时调用） */
  setCurrentProject: (project: Project | null) => void
  /** 从数据库重新加载当前项目数据 */
  refreshCurrentProject: () => Promise<void>
  /** 创建新项目 */
  createProject: (data: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'archived'>) => Promise<Project>
  /** 更新项目信息 */
  updateProject: (id: string, data: Partial<Project>) => Promise<void>
  /** 归档/取消归档 */
  archiveProject: (id: string, archived: boolean) => Promise<void>
  /** 永久删除项目 */
  deleteProject: (id: string) => Promise<void>
  /** 清除错误状态 */
  clearError: () => void
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  currentProject: null,
  isLoading: false,
  error: null,

  loadProjects: async (includeArchived = false) => {
    set({ isLoading: true, error: null })
    try {
      const projects = await getScopepackApi().project.list(includeArchived)
      set({ projects, isLoading: false })
    } catch (err) {
      set({ error: String(err), isLoading: false })
    }
  },

  setCurrentProject: (project) => set({ currentProject: project }),

  refreshCurrentProject: async () => {
    const { currentProject } = get()
    if (!currentProject) return
    const updated = await getScopepackApi().project.get(currentProject.id)
    set({ currentProject: updated })
  },

  createProject: async (data) => {
    set({ isLoading: true, error: null })
    try {
      const project = await getScopepackApi().project.create(data)
      set(state => ({
        projects: [project, ...state.projects],
        isLoading: false
      }))
      return project
    } catch (err) {
      set({ error: String(err), isLoading: false })
      throw err
    }
  },

  updateProject: async (id, data) => {
    const updated = await getScopepackApi().project.update(id, data)
    set(state => ({
      projects: state.projects.map(p => p.id === id ? updated : p),
      currentProject: state.currentProject?.id === id ? updated : state.currentProject
    }))
  },

  archiveProject: async (id, archived) => {
    await getScopepackApi().project.archive(id, archived)
    await get().loadProjects()
  },

  deleteProject: async (id) => {
    await getScopepackApi().project.delete(id)
    set(state => ({
      projects: state.projects.filter(p => p.id !== id),
      currentProject: state.currentProject?.id === id ? null : state.currentProject
    }))
  },

  clearError: () => set({ error: null })
}))
