/**
 * 历史与留痕页（History & Audit）
 *
 * 功能：
 *   - 列表展示当前项目所有导出历史（最新在前）
 *   - 每条记录显示：版本、导出时间、输出路径、统计摘要（条目数/证据数/风险数）
 *   - 行操作：
 *       - 打开目录（在系统文件管理器中打开）
 *       - 复制摘要（TODO）
 *       - 查看详情（展开快照，TODO）
 *
 * 对应原型规格：History_Page_Spec.zh-CN.md
 */

import React, { useEffect, useState } from 'react'
import { useProjectStore } from '@renderer/stores/project-store'
import { useUIStore } from '@renderer/stores/ui-store'
import { getScopepackApi } from '@renderer/lib/scopepack'
import { formatDateTime } from '@renderer/lib/utils'
import type { ExportHistoryListItem } from '@renderer/types'
import { FolderOpenIcon, Archive as ArchiveBoxIcon } from 'lucide-react'

export default function HistoryPage(): React.JSX.Element {
  const { currentProject } = useProjectStore()
  const { navigateTo, addToast } = useUIStore()
  const [records, setRecords] = useState<ExportHistoryListItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!currentProject) return
    setIsLoading(true)
    getScopepackApi().history.list(currentProject.id)
      .then(data => { setRecords(data); setIsLoading(false) })
      .catch((err) => {
        addToast('error', String(err))
        setIsLoading(false)
      })
  }, [currentProject?.id])

  const handleOpenDir = async (outputPath: string) => {
    await getScopepackApi().history.openDir(outputPath)
  }

  if (!currentProject) return <div className="p-8 text-gray-400">未选择项目</div>

  return (
    <div className="flex flex-col h-full">
      {/* 顶部导航 */}
      <header className="h-14 flex items-center gap-3 px-6 border-b border-gray-200 bg-white shrink-0">
        <button onClick={() => navigateTo('scope-items')} className="text-sm text-gray-500 hover:text-gray-700">← 返回</button>
        <span className="text-gray-300">|</span>
        <span className="font-semibold text-gray-900 text-sm">导出历史</span>
        <span className="text-gray-400 text-sm">{currentProject.project_name}</span>
      </header>

      {/* 主内容 */}
      <main className="flex-1 overflow-y-auto px-6 py-6">
        {isLoading && <div className="text-gray-400 text-sm">加载中...</div>}

        {!isLoading && records.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <ArchiveBoxIcon className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">还没有导出记录</p>
          </div>
        )}

        <div className="space-y-3 max-w-3xl">
          {records.map(record => (
            <div
              key={record.id}
              className="bg-white border border-gray-200 rounded-xl p-5 hover:border-gray-300 transition-colors"
            >
              {/* 顶部：版本 + 时间 + 操作 */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold text-indigo-600 text-sm">{record.version}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    record.export_as === 'zip' ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {record.export_as === 'zip' ? 'ZIP' : '文件夹'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenDir(record.output_path)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <FolderOpenIcon className="w-3.5 h-3.5" />
                    打开目录
                  </button>
                </div>
              </div>

              {/* 统计信息 */}
              <div className="mt-3 flex items-center gap-5 text-xs text-gray-500">
                <span>条目 {record.stats.total_scope_count}</span>
                <span className="text-green-600">已交付 {record.stats.delivered_count}</span>
                <span>证据 {record.stats.evidence_count_total}</span>
                {record.stats.errors_count > 0 && (
                  <span className="text-red-500">⚠ {record.stats.errors_count} 必修项</span>
                )}
                {record.stats.warnings_count > 0 && (
                  <span className="text-yellow-600">△ {record.stats.warnings_count} 建议项</span>
                )}
              </div>

              {/* 输出路径 */}
              <p className="mt-2 text-xs text-gray-400 font-mono truncate">{record.output_path}</p>

              {/* 时间戳 */}
              <p className="mt-1 text-xs text-gray-400">
                导出时间：{formatDateTime(record.exported_at)}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
