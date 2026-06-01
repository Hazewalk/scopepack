/**
 * 范围清单页（Scope Items）
 *
 * 功能：
 *   - 列表展示当前项目的所有范围条目
 *   - 每行显示：id、标题、合同引用、状态徽章、证据数量
 *   - 顶部操作：新增条目、导入 CSV、进入映射工作台、导出
 *   - 行操作：编辑、删除、直接切换状态
 *
 * 对应原型规格：Scope_Items_Page_Spec.zh-CN.md
 */

import React, { useEffect, useState } from 'react'
import { useProjectStore } from '@renderer/stores/project-store'
import { useScopeStore } from '@renderer/stores/scope-store'
import { useUIStore } from '@renderer/stores/ui-store'
import { SCOPE_STATUS_LABELS, SCOPE_STATUS_OPTIONS } from '@renderer/types'
import type { ScopeItem, ScopeStatus } from '@renderer/types'
import NewScopeItemModal from '@renderer/components/NewScopeItemModal'
import EditScopeItemModal from '@renderer/components/EditScopeItemModal'
import ScopeImportModal from '@renderer/components/ScopeImportModal'
import {
  PlusIcon, Upload as ArrowUpTrayIcon, MapIcon,
  Paperclip as PaperClipIcon, PencilIcon, TrashIcon
} from 'lucide-react'

export default function ScopeItemsPage(): React.JSX.Element {
  const { currentProject } = useProjectStore()
  const { items, isLoading, loadItems, deleteItem, updateItem, selectItem } = useScopeStore()
  const { navigateTo, openExportModal, addToast } = useUIStore()
  const [showNewItemForm, setShowNewItemForm] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [editingItem, setEditingItem] = useState<(ScopeItem & { evidence_count: number }) | null>(null)

  useEffect(() => {
    if (currentProject) loadItems(currentProject.id)
  }, [currentProject?.id])

  if (!currentProject) return <div className="p-8 text-gray-400">未选择项目</div>

  const handleDeleteItem = async (id: string) => {
    if (!confirm(`确认删除条目 "${id}"？此操作不可撤销。`)) return
    await deleteItem(id, currentProject.id)
    addToast('success', `条目 ${id} 已删除`)
  }

  const handleStatusChange = async (id: string, status: ScopeStatus) => {
    const result = await updateItem(id, currentProject.id, { status })
    if (result.success) {
      addToast('success', `条目 ${id} 状态已更新`)
    } else {
      addToast('error', result.error ?? '状态更新失败')
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* 顶部工具栏 */}
      <header className="h-14 flex items-center justify-between px-6 border-b border-gray-200 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigateTo('startup')} className="text-sm text-gray-500 hover:text-gray-700">← 返回</button>
          <div>
            <span className="font-semibold text-gray-900">{currentProject.project_name}</span>
            <span className="ml-2 text-sm text-gray-400">{currentProject.client_name}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNewItemForm(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <PlusIcon className="w-4 h-4" /> 新增条目
          </button>
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
            title="从 scope.csv 导入"
          >
            <ArrowUpTrayIcon className="w-4 h-4" /> 导入 CSV
          </button>
          <button
            onClick={() => navigateTo('mapping-workbench')}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <MapIcon className="w-4 h-4" /> 映射工作台
          </button>
          <button
            onClick={openExportModal}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700"
          >
            导出交付包
          </button>
        </div>
      </header>

      {/* 表格区域 */}
      <main className="flex-1 overflow-y-auto">
        {isLoading && <div className="p-8 text-gray-400 text-sm">加载中...</div>}

        {!isLoading && items.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <p className="text-sm">还没有范围条目，点击"新增条目"或"导入 CSV"开始</p>
          </div>
        )}

        {items.length > 0 && (
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-500 w-24">ID</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">标题</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 w-40">合同引用</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 w-28">状态</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500 w-16">证据</th>
                <th className="w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map(item => (
                <ScopeItemRow
                  key={`${item.id}-${item.project_id}`}
                  item={item}
                  onEdit={() => setEditingItem(item)}
                  onDelete={() => handleDeleteItem(item.id)}
                  onStatusChange={(status) => handleStatusChange(item.id, status)}
                  onMappingOpen={() => {
                    void selectItem(item.id, currentProject.id)
                    navigateTo('mapping-workbench')
                  }}
                />
              ))}
            </tbody>
          </table>
        )}
      </main>

      {/* 底部状态栏：统计信息 */}
      <footer className="h-9 flex items-center px-6 border-t border-gray-200 bg-white shrink-0 text-xs text-gray-400">
        共 {items.length} 条 ·
        已交付 {items.filter(i => i.status === 'delivered').length} ·
        进行中 {items.filter(i => i.status === 'in_progress').length}
      </footer>

      {showNewItemForm && (
        <NewScopeItemModal
          projectId={currentProject.id}
          onClose={() => setShowNewItemForm(false)}
        />
      )}
      {showImportModal && (
        <ScopeImportModal
          projectId={currentProject.id}
          onClose={() => setShowImportModal(false)}
        />
      )}
      {editingItem && (
        <EditScopeItemModal
          projectId={currentProject.id}
          item={editingItem}
          onClose={() => setEditingItem(null)}
        />
      )}
    </div>
  )
}

// ── 表格行组件 ────────────────────────────────────────────────────────────

function ScopeItemRow({ item, onEdit, onDelete, onStatusChange, onMappingOpen }: {
  item: ScopeItem & { evidence_count: number }
  onEdit: () => void
  onDelete: () => void
  onStatusChange: (status: ScopeStatus) => void
  onMappingOpen: () => void
}) {
  const statusCfg = SCOPE_STATUS_LABELS[item.status]
  const statusColors: Record<string, string> = {
    gray: 'bg-gray-100 text-gray-600',
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-green-100 text-green-700',
    yellow: 'bg-yellow-100 text-yellow-700',
    red: 'bg-red-100 text-red-600'
  }

  return (
    <tr className="group hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3 font-mono text-gray-500 text-xs">{item.id}</td>
      <td className="px-4 py-3 text-gray-900">{item.title}</td>
      <td className="px-4 py-3 text-gray-400 text-xs truncate max-w-[10rem]">{item.contract_ref ?? '-'}</td>
      <td className="px-4 py-3">
        <select
          value={item.status}
          onChange={e => onStatusChange(e.target.value as ScopeStatus)}
          className={`text-xs font-medium rounded-lg border-0 py-1 pl-2 pr-6 cursor-pointer focus:ring-2 focus:ring-indigo-500 ${statusColors[statusCfg?.color ?? 'gray']}`}
          title="修改状态"
        >
          {SCOPE_STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{SCOPE_STATUS_LABELS[s]?.zh ?? s}</option>
          ))}
        </select>
      </td>
      <td className="px-4 py-3 text-center">
        <span className={`inline-flex items-center gap-1 text-xs ${item.evidence_count > 0 ? 'text-green-600' : 'text-gray-300'}`}>
          <PaperClipIcon className="w-3 h-3" />
          {item.evidence_count}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onEdit} className="p-1 text-gray-400 hover:text-indigo-600" title="编辑">
            <PencilIcon className="w-3.5 h-3.5" />
          </button>
          <button onClick={onMappingOpen} className="p-1 text-gray-400 hover:text-indigo-600" title="在映射工作台中打开">
            <MapIcon className="w-3.5 h-3.5" />
          </button>
          <button onClick={onDelete} className="p-1 text-gray-400 hover:text-red-500" title="删除">
            <TrashIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  )
}
