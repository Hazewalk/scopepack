/**
 * 导出弹窗（Export Modal）
 *
 * 用户在此配置并触发导出操作：
 *   - 版本号输入（自动建议下一个 patch 版本）
 *   - 输出路径选择（调用系统目录对话框）
 *   - 导出形式：文件夹 / ZIP
 *   - 可选：计算文件哈希（SHA-256）
 *
 * 点击"导出"前自动运行 Preflight：
 *   - must_fix 不为空时展示错误并阻止导出
 *   - recommended 不为空时展示警告但允许继续
 *
 * 对应原型规格：Export_Modal_Spec.zh-CN.md / Preflight_Spec.zh-CN.md
 */

import React, { useState, useEffect } from 'react'
import { useProjectStore } from '@renderer/stores/project-store'
import { useScopeStore } from '@renderer/stores/scope-store'
import { useUIStore } from '@renderer/stores/ui-store'
import { getScopepackApi } from '@renderer/lib/scopepack'
import { suggestNextVersion } from '@renderer/lib/utils'
import type { ExportOptions, PreflightResult } from '@renderer/types'
import AppModal from '@renderer/components/AppModal'
import { X as XMarkIcon, FolderOpenIcon, TriangleAlert as ExclamationTriangleIcon, CheckCircleIcon } from 'lucide-react'

export default function ExportModal(): React.JSX.Element {
  const { currentProject } = useProjectStore()
  const { preflight, runPreflight } = useScopeStore()
  const { closeExportModal, addToast } = useUIStore()

  const [options, setOptions] = useState<ExportOptions>({
    version: 'v1.0.0',
    output_path: '',
    export_as: 'folder',
    compute_hashes: false
  })
  const [isExporting, setIsExporting] = useState(false)
  const [preflightResult, setPreflightResult] = useState<PreflightResult | null>(null)
  const [isCheckingPreflight, setIsCheckingPreflight] = useState(false)
  const [exportResult, setExportResult] = useState<{ success: boolean; outputPath?: string; error?: string } | null>(null)

  useEffect(() => {
    if (!currentProject) return

    // 加载历史记录以建议下一版本
    getScopepackApi().history.list(currentProject.id).then(records => {
      const lastVersion = records[0]?.version ?? null
      setOptions(prev => ({ ...prev, version: suggestNextVersion(lastVersion) }))
    })
  }, [currentProject?.id])

  const handleChooseDir = async () => {
    const dir = await getScopepackApi().exportPack.chooseDir()
    if (dir) setOptions(prev => ({ ...prev, output_path: dir }))
  }

  const handleRunPreflight = async () => {
    if (!currentProject) return
    setIsCheckingPreflight(true)
    const result = await getScopepackApi().preflight.run(currentProject.id)
    setPreflightResult(result)
    setIsCheckingPreflight(false)
  }

  const handleExport = async () => {
    if (!currentProject) return
    if (!options.output_path) { addToast('error', '请选择输出路径'); return }
    if (!options.version)     { addToast('error', '请输入版本号'); return }

    // 导出前运行 Preflight
    setIsCheckingPreflight(true)
    const pf = await getScopepackApi().preflight.run(currentProject.id)
    setPreflightResult(pf)
    setIsCheckingPreflight(false)

    if (!pf.can_export) {
      addToast('error', `Preflight 检查未通过，请修复 ${pf.must_fix.length} 个必须修复问题`)
      return
    }

    setIsExporting(true)
    const result = await getScopepackApi().exportPack.package(currentProject.id, options)
    setIsExporting(false)

    if (result.success) {
      setExportResult({ success: true, outputPath: result.outputPath })
      const missing = (result.stats as { missing_evidence_paths?: number } | undefined)?.missing_evidence_paths ?? 0
      addToast('success', `导出成功：${options.version}`)
      if (missing > 0) {
        addToast('warning', `${missing} 条证据路径在本机不存在，未复制到交付包`)
      }
    } else {
      setExportResult({ success: false, error: result.error })
      addToast('error', result.error ?? '导出失败')
    }
  }

  return (
    <AppModal onClose={closeExportModal} panelClassName="max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">导出交付包</h2>
          <button onClick={closeExportModal} className="p-1 text-gray-400 hover:text-gray-600 rounded">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* ── 版本号 ─────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">版本号</label>
            <input
              type="text"
              value={options.version}
              onChange={e => setOptions(p => ({ ...p, version: e.target.value }))}
              placeholder="v1.0.0"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* ── 输出路径 ────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">输出路径</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={options.output_path}
                readOnly
                placeholder="点击右侧按钮选择目录..."
                className="flex-1 px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-gray-50 cursor-not-allowed truncate"
              />
              <button
                onClick={handleChooseDir}
                className="px-3 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                <FolderOpenIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ── 导出形式 ────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">导出形式</label>
            <div className="flex gap-3">
              {(['folder', 'zip'] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setOptions(p => ({ ...p, export_as: type }))}
                  className={`flex-1 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                    options.export_as === type
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {type === 'folder' ? '📁 文件夹' : '🗜️ ZIP 压缩包'}
                </button>
              ))}
            </div>
          </div>

          {/* ── 计算哈希 ────────────────────────────────────────────── */}
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={options.compute_hashes}
              onChange={e => setOptions(p => ({ ...p, compute_hashes: e.target.checked }))}
              className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-700">计算文件 SHA-256 哈希（可选，大文件较慢）</span>
          </label>

          {/* ── Preflight 结果展示 ───────────────────────────────────── */}
          {preflightResult && (
            <div className="rounded-xl border overflow-hidden">
              {preflightResult.must_fix.length > 0 && (
                <div className="bg-red-50 border-b border-red-100 px-4 py-3">
                  <div className="flex items-center gap-2 text-red-700 text-sm font-medium mb-2">
                    <ExclamationTriangleIcon className="w-4 h-4" />
                    必须修复（{preflightResult.must_fix.length} 项）
                  </div>
                  {preflightResult.must_fix.map(issue => (
                    <div key={issue.code} className="text-xs text-red-600 ml-6">
                      {issue.message_zh_cn}（{issue.affected_item_ids.join(', ')}）
                    </div>
                  ))}
                </div>
              )}
              {preflightResult.recommended.length > 0 && (
                <div className="bg-yellow-50 px-4 py-3">
                  <div className="flex items-center gap-2 text-yellow-700 text-sm font-medium mb-2">
                    △ 建议完善（{preflightResult.recommended.length} 项）
                  </div>
                  {preflightResult.recommended.map(issue => (
                    <div key={issue.code} className="text-xs text-yellow-600 ml-6">
                      {issue.message_zh_cn}（{issue.affected_item_ids.join(', ')}）
                    </div>
                  ))}
                </div>
              )}
              {preflightResult.can_export && preflightResult.must_fix.length === 0 && (
                <div className="bg-green-50 px-4 py-3 flex items-center gap-2 text-green-700 text-sm">
                  <CheckCircleIcon className="w-4 h-4" />
                  Preflight 通过，可以导出
                </div>
              )}
            </div>
          )}

          {/* ── 导出成功结果 ─────────────────────────────────────────── */}
          {exportResult?.success && (
            <div className="bg-green-50 rounded-xl px-4 py-3 text-sm text-green-700">
              ✓ 导出成功！路径：
              <span className="font-mono text-xs ml-1 break-all">{exportResult.outputPath}</span>
            </div>
          )}
          {exportResult?.success === false && (
            <div className="bg-red-50 rounded-xl px-4 py-3 text-sm text-red-600">
              导出失败：{exportResult.error}
            </div>
          )}
        </div>

        {/* 底部操作按钮 */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={handleRunPreflight}
            disabled={isCheckingPreflight}
            className="text-sm text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
          >
            {isCheckingPreflight ? '检查中...' : '运行 Preflight 检查'}
          </button>
          <div className="flex gap-3">
            <button onClick={closeExportModal} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900">取消</button>
            <button
              onClick={handleExport}
              disabled={isExporting || !options.output_path}
              className="px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {isExporting ? '导出中...' : '导出'}
            </button>
          </div>
        </div>
    </AppModal>
  )
}
