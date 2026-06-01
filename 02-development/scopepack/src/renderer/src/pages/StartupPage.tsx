/**
 * 启动页（最近项目列表）
 *
 * 功能：
 *   - 展示所有活跃项目（按更新时间倒序）
 *   - 点击项目卡片 → 打开该项目（进入 scope-items 页）
 *   - "新建项目"按钮 → 打开新建向导
 *   - 快捷操作：归档、删除
 *
 * 对应原型规格：Startup_And_Project_Wizard_Spec.zh-CN.md
 */

import React, { useEffect } from 'react'
import { useProjectStore } from '@renderer/stores/project-store'
import { useScopeStore } from '@renderer/stores/scope-store'
import { useUIStore } from '@renderer/stores/ui-store'
import { formatDateTime } from '@renderer/lib/utils'
import { PlusIcon, FolderOpenIcon, Archive as ArchiveBoxIcon } from 'lucide-react'

export default function StartupPage(): React.JSX.Element {
  const { projects, isLoading, error, loadProjects, setCurrentProject, archiveProject } = useProjectStore()
  const { loadItems } = useScopeStore()
  const { navigateTo } = useUIStore()

  useEffect(() => {
    loadProjects()
  }, [])

  const handleOpenProject = async (project: typeof projects[0]) => {
    setCurrentProject(project)
    await loadItems(project.id)
    navigateTo('scope-items')
  }

  return (
    <div className="flex flex-col h-full">
      {/* 顶部导航栏 */}
      <header className="h-14 flex items-center justify-between px-6 border-b border-gray-200 bg-white shrink-0">
        <div className="flex items-center gap-2">
          {/* TODO: 替换为 ScopePack Logo */}
          <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">SP</span>
          </div>
          <span className="font-semibold text-gray-900">ScopePack</span>
        </div>
        <button
          onClick={() => navigateTo('new-project')}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          新建项目
        </button>
      </header>

      {/* 主内容区 */}
      <main className="flex-1 overflow-y-auto px-6 py-8">
        <h1 className="text-xl font-semibold text-gray-900 mb-6">最近项目</h1>

        {error && (
          <p className="mb-4 text-sm text-red-500 rounded-lg bg-red-50 border border-red-100 px-4 py-3">{error}</p>
        )}

        {isLoading && (
          <div className="text-gray-400 text-sm">加载中...</div>
        )}

        {!isLoading && projects.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <FolderOpenIcon className="w-12 h-12 mb-3 opacity-40" />
            <p className="text-sm">还没有项目，点击右上角新建一个吧</p>
          </div>
        )}

        {/* 项目卡片列表 */}
        <div className="grid grid-cols-1 gap-3 max-w-2xl">
          {projects.map(project => (
            <div
              key={project.id}
              className="group bg-white border border-gray-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer"
              onClick={() => handleOpenProject(project)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h2 className="font-medium text-gray-900 truncate">{project.project_name}</h2>
                  <p className="text-sm text-gray-500 mt-0.5">{project.client_name}</p>
                  {project.live_url && (
                    <p className="text-xs text-indigo-500 mt-1 truncate">{project.live_url}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  {/* 归档按钮 */}
                  <button
                    onClick={(e) => { e.stopPropagation(); archiveProject(project.id, true) }}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md"
                    title="归档项目"
                  >
                    <ArchiveBoxIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                最近更新：{formatDateTime(project.updated_at)}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
