/**
 * 映射工作台（Mapping Workbench）
 *
 * 三栏布局：
 *   左栏（~280px）：范围条目列表，可选中
 *   中栏（~500px）：选中条目的详情 + 证据绑定面板
 *   右栏（~360px）：交付包预览（目录结构 + 文档预览）
 *
 * 证据操作：
 *   - 添加文件 / 添加目录（调用系统文件对话框）
 *   - 拖拽绑定（TODO：V0.2 实现）
 *   - 设置用途（source/deploy_script/docs/proof/other）
 *   - 移除绑定（不删除文件）
 *
 * 对应原型规格：Mapping_Workbench_Spec.zh-CN.md
 */

import React, { useEffect, useState } from 'react'
import { useProjectStore } from '@renderer/stores/project-store'
import { useScopeStore } from '@renderer/stores/scope-store'
import { useUIStore } from '@renderer/stores/ui-store'
import { SCOPE_STATUS_LABELS, EVIDENCE_PURPOSE_LABELS } from '@renderer/types'
import type { Evidence, EvidencePurpose } from '@renderer/types'
import { getScopepackApi } from '@renderer/lib/scopepack'
import { truncatePath } from '@renderer/lib/utils'
import { FileText as DocumentTextIcon, FolderIcon, X as XMarkIcon, PlusIcon } from 'lucide-react'

export default function MappingWorkbench(): React.JSX.Element {
  const { currentProject } = useProjectStore()
  const { items, selectedItemId, evidence, loadItems, selectItem, addEvidence, removeEvidence } = useScopeStore()
  const { navigateTo, openExportModal, addToast } = useUIStore()
  const [docPreview, setDocPreview] = useState<Record<string, string> | null>(null)
  const [previewTab, setPreviewTab] = useState<string>('README.zh-CN.md')

  useEffect(() => {
    if (currentProject) {
      loadItems(currentProject.id)
    }
  }, [currentProject?.id])

  if (!currentProject) return <div className="p-8 text-gray-400">未选择项目</div>

  const selectedItem = items.find(i => i.id === selectedItemId)

  const handleAddFile = async () => {
    if (!selectedItem) return
    const filePath = await getScopepackApi().exportPack.chooseFile()
    if (!filePath) return
    const result = await addEvidence({
      scope_item_id: selectedItem.id,
      project_id: currentProject.id,
      type: 'file',
      path: filePath,
      purpose: 'source'
    })
    if (result.success) addToast('success', '证据文件已绑定')
    else addToast('error', result.error ?? '绑定失败')
  }

  const handleAddFolder = async () => {
    if (!selectedItem) return
    const folderPath = await getScopepackApi().exportPack.chooseFolder()
    if (!folderPath) return
    const result = await addEvidence({
      scope_item_id: selectedItem.id,
      project_id: currentProject.id,
      type: 'folder',
      path: folderPath,
      purpose: 'source'
    })
    if (result.success) addToast('success', '证据目录已绑定')
    else addToast('error', result.error ?? '绑定失败')
  }

  const handleGenerateDocs = async () => {
    const result = await getScopepackApi().docs.generate(currentProject.id)
    if (result.success && result.docs) {
      setDocPreview(result.docs)
      addToast('success', '文档预览已刷新')
    } else {
      addToast('error', result.error ?? '生成失败')
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* 顶部工具栏 */}
      <header className="h-14 flex items-center justify-between px-4 border-b border-gray-200 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigateTo('scope-items')} className="text-sm text-gray-500 hover:text-gray-700">← 范围清单</button>
          <span className="text-gray-300">|</span>
          <span className="font-medium text-gray-900 text-sm">映射工作台</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleGenerateDocs} className="px-3 py-1.5 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
            Generate Docs
          </button>
          <button onClick={openExportModal} className="px-4 py-1.5 text-sm bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700">
            导出
          </button>
        </div>
      </header>

      {/* 三栏主体 */}
      <div className="flex-1 flex overflow-hidden">
        {/* ── 左栏：范围条目列表 ──────────────────────────────────────── */}
        <aside className="w-[280px] border-r border-gray-200 bg-white overflow-y-auto shrink-0">
          <div className="p-3 border-b border-gray-100">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">范围条目</p>
          </div>
          {items.map(item => {
            const statusCfg = SCOPE_STATUS_LABELS[item.status]
            const isSelected = item.id === selectedItemId
            return (
              <div
                key={item.id}
                onClick={() => selectItem(item.id, currentProject.id)}
                className={`px-4 py-3 cursor-pointer border-b border-gray-50 transition-colors ${
                  isSelected ? 'bg-indigo-50 border-l-2 border-l-indigo-500' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-gray-400">{item.id}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                    statusCfg?.color === 'green' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>{statusCfg?.zh}</span>
                </div>
                <p className="text-sm text-gray-900 mt-0.5 truncate">{item.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">{item.evidence_count} 个证据</p>
              </div>
            )
          })}
        </aside>

        {/* ── 中栏：条目详情 + 证据 ───────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
          {!selectedItem && (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
              ← 在左侧选择一个范围条目
            </div>
          )}
          {selectedItem && (
            <div className="space-y-6 max-w-xl">
              {/* 条目信息 */}
              <div className="bg-white rounded-xl p-5 border border-gray-200">
                <h2 className="font-semibold text-gray-900">{selectedItem.title}</h2>
                <div className="mt-3 space-y-2 text-sm">
                  <InfoRow label="ID" value={selectedItem.id} mono />
                  <InfoRow label="合同引用" value={selectedItem.contract_ref ?? '-'} />
                  <InfoRow label="验收标准" value={selectedItem.acceptance ?? '-'} />
                  <InfoRow label="备注" value={selectedItem.notes ?? '-'} />
                </div>
              </div>

              {/* 证据面板 */}
              <div className="bg-white rounded-xl p-5 border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900">证据绑定</h3>
                  <div className="flex gap-2">
                    <button onClick={handleAddFile} className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                      <PlusIcon className="w-3 h-3" /> 文件
                    </button>
                    <button onClick={handleAddFolder} className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                      <PlusIcon className="w-3 h-3" /> 目录
                    </button>
                  </div>
                </div>

                {evidence.length === 0 && (
                  <p className="text-sm text-gray-400 py-4 text-center">
                    还未绑定任何证据，点击上方按钮或拖拽文件到此处
                  </p>
                )}

                <div className="space-y-2">
                  {evidence.map(ev => (
                    <EvidenceRow
                      key={ev.id}
                      evidence={ev}
                      onRemove={() => removeEvidence(ev.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* ── 右栏：交付包预览 ────────────────────────────────────────── */}
        <aside className="w-[360px] border-l border-gray-200 bg-white overflow-hidden flex flex-col shrink-0">
          <div className="p-3 border-b border-gray-100 flex items-center justify-between">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">文档预览</p>
          </div>

          {!docPreview && (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm p-6 text-center">
              点击"Generate Docs"生成文档预览
            </div>
          )}

          {docPreview && (
            <>
              {/* 文档标签页 */}
              <div className="flex overflow-x-auto border-b border-gray-100">
                {Object.keys(docPreview).map(name => (
                  <button
                    key={name}
                    onClick={() => setPreviewTab(name)}
                    className={`px-3 py-2 text-xs whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                      previewTab === name
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {name.replace('.md', '')}
                  </button>
                ))}
              </div>
              {/* 文档内容（原始 Markdown 预览） */}
              <div className="flex-1 overflow-y-auto p-4">
                <pre className="text-xs text-gray-700 whitespace-pre-wrap font-mono leading-relaxed">
                  {docPreview[previewTab]}
                </pre>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}

// ── 内部组件 ──────────────────────────────────────────────────────────────

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex gap-3">
      <span className="w-20 shrink-0 text-gray-400">{label}</span>
      <span className={`text-gray-700 ${mono ? 'font-mono text-xs' : ''}`}>{value}</span>
    </div>
  )
}

function EvidenceRow({ evidence: ev, onRemove }: { evidence: Evidence; onRemove: () => void }) {
  const purposeLabel = EVIDENCE_PURPOSE_LABELS[ev.purpose]?.zh ?? ev.purpose
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 bg-gray-50 group">
      {ev.type === 'folder'
        ? <FolderIcon className="w-4 h-4 text-amber-500 shrink-0" />
        : <DocumentTextIcon className="w-4 h-4 text-blue-500 shrink-0" />
      }
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-700 truncate font-mono">{truncatePath(ev.path)}</p>
        <p className="text-xs text-gray-400">{purposeLabel}</p>
      </div>
      <button
        onClick={onRemove}
        className="p-1 text-gray-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
        title="移除绑定（不删除文件）"
      >
        <XMarkIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
