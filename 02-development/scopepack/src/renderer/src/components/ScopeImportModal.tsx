/**
 * CSV 导入预览与确认弹窗
 */

import React, { useState } from 'react'
import { getScopepackApi, pickAndParseCsv } from '@renderer/lib/scopepack'
import { useScopeStore } from '@renderer/stores/scope-store'
import { useUIStore } from '@renderer/stores/ui-store'
import { SCOPE_STATUS_LABELS } from '@renderer/types'
import type { CsvPickResult } from '@renderer/types'
import AppModal from '@renderer/components/AppModal'
import { X as XMarkIcon, TriangleAlert as ExclamationTriangleIcon, Upload as UploadIcon } from 'lucide-react'

interface Props {
  projectId: string
  onClose: () => void
}

export default function ScopeImportModal({ projectId, onClose }: Props): React.JSX.Element {
  const { loadItems } = useScopeStore()
  const { addToast } = useUIStore()
  const [pickResult, setPickResult] = useState<CsvPickResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isCommitting, setIsCommitting] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const handlePickFile = async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const result = await pickAndParseCsv()
      if (!result) return
      setPickResult(result)
    } catch (err) {
      setLoadError(String(err))
    } finally {
      setIsLoading(false)
    }
  }

  const handleCommit = async () => {
    if (!pickResult || pickResult.errors.length > 0) return
    if (pickResult.rows.length === 0) {
      addToast('warning', '没有可导入的数据行')
      return
    }

    setIsCommitting(true)
    try {
      const result = await getScopepackApi().importCsv.commit(projectId, pickResult.rows)
      await loadItems(projectId)
      addToast(
        'success',
        `已导入 ${result.imported} 条${result.duplicates > 0 ? `（${result.duplicates} 条因 ID 重复已生成副本）` : ''}`
      )
      onClose()
    } catch (err) {
      addToast('error', String(err))
    } finally {
      setIsCommitting(false)
    }
  }

  const hasErrors = (pickResult?.errors.length ?? 0) > 0
  const canImport = pickResult && !hasErrors && pickResult.rows.length > 0

  return (
    <AppModal onClose={onClose} panelClassName="max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <div>
            <h2 className="font-semibold text-gray-900">导入 CSV</h2>
            {pickResult && (
              <p className="text-xs text-gray-500 mt-0.5">{pickResult.fileName}</p>
            )}
          </div>
          <button type="button" onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {!pickResult && (
            <div className="flex flex-col items-center py-8 gap-4">
              <p className="text-sm text-gray-600 text-center">
                请选择 scope.csv（含表头与数据行）。开发模式下请勿依赖自动弹窗，点击下方按钮选择文件。
              </p>
              <button
                type="button"
                onClick={handlePickFile}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                <UploadIcon className="w-4 h-4" />
                {isLoading ? '正在解析...' : '选择 CSV 文件'}
              </button>
            </div>
          )}

          {pickResult && (
            <button
              type="button"
              onClick={handlePickFile}
              disabled={isLoading}
              className="text-sm text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
            >
              {isLoading ? '正在读取...' : '重新选择文件'}
            </button>
          )}

          {loadError && <p className="text-sm text-red-500">{loadError}</p>}

          {pickResult && hasErrors && (
            <div className="rounded-lg bg-red-50 border border-red-100 p-4">
              <p className="text-sm font-medium text-red-800 mb-2">
                发现 {pickResult.errors.length} 个错误，请修正 CSV 后重新导入
              </p>
              <ul className="text-xs text-red-700 space-y-1 max-h-32 overflow-y-auto">
                {pickResult.errors.map((issue, i) => (
                  <li key={i}>第 {issue.row} 行 · {issue.field}: {issue.message}</li>
                ))}
              </ul>
            </div>
          )}

          {pickResult && pickResult.warnings.length > 0 && (
            <div className="rounded-lg bg-yellow-50 border border-yellow-100 p-4">
              <p className="text-sm font-medium text-yellow-800 mb-2 flex items-center gap-1.5">
                <ExclamationTriangleIcon className="w-4 h-4" />
                {pickResult.warnings.length} 条警告（可继续导入）
              </p>
              <ul className="text-xs text-yellow-800 space-y-1 max-h-24 overflow-y-auto">
                {pickResult.warnings.slice(0, 8).map((issue, i) => (
                  <li key={i}>第 {issue.row} 行 · {issue.field}: {issue.message}</li>
                ))}
                {pickResult.warnings.length > 8 && (
                  <li>…还有 {pickResult.warnings.length - 8} 条</li>
                )}
              </ul>
            </div>
          )}

          {pickResult && pickResult.rows.length > 0 && (
            <div>
              <p className="text-sm text-gray-600 mb-2">
                预览 {pickResult.rows.length} 条有效数据
              </p>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-gray-500">ID</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-500">标题</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-500">状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pickResult.rows.slice(0, 20).map(row => (
                      <tr key={row.row}>
                        <td className="px-3 py-2 font-mono text-gray-600">{row.id}</td>
                        <td className="px-3 py-2 text-gray-900 truncate max-w-[12rem]">{row.title}</td>
                        <td className="px-3 py-2 text-gray-500">
                          {SCOPE_STATUS_LABELS[row.status]?.zh ?? row.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {pickResult.rows.length > 20 && (
                  <p className="text-xs text-gray-400 px-3 py-2 border-t border-gray-100">
                    仅显示前 20 行，共 {pickResult.rows.length} 行将写入数据库
                  </p>
                )}
              </div>
            </div>
          )}

          {pickResult && !hasErrors && pickResult.rows.length === 0 && (
            <div className="rounded-lg bg-gray-50 border border-gray-200 p-4 text-sm text-gray-600 space-y-2">
              <p className="font-medium text-gray-800">CSV 中没有可导入的数据行</p>
              <p>当前文件可能只有表头。请在表头下增加数据行，例如：</p>
              <pre className="text-xs bg-white border border-gray-200 rounded p-2 overflow-x-auto">{`F-001,首页改版,合同 3.1,上线可访问,not_started`}</pre>
            </div>
          )}

          <p className="text-xs text-gray-400">
            必需列：id, title, contract_ref, acceptance, status
          </p>
        </div>

        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-200 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleCommit}
            disabled={!canImport || isCommitting}
            className="px-4 py-2 text-sm bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {isCommitting ? '导入中...' : `确认导入${pickResult ? ` (${pickResult.rows.length} 条)` : ''}`}
          </button>
        </div>
    </AppModal>
  )
}
