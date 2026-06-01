/**
 * 编辑范围条目弹窗
 */

import React, { useEffect, useRef, useState } from 'react'
import AppModal from '@renderer/components/AppModal'
import { useScopeStore } from '@renderer/stores/scope-store'
import { useUIStore } from '@renderer/stores/ui-store'
import { SCOPE_STATUS_LABELS, SCOPE_STATUS_OPTIONS } from '@renderer/types'
import type { ScopeItem, ScopeStatus } from '@renderer/types'
import { X as XMarkIcon } from 'lucide-react'

const inputClass =
  'w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500'

interface Props {
  projectId: string
  item: ScopeItem
  onClose: () => void
}

export default function EditScopeItemModal({ projectId, item, onClose }: Props): React.JSX.Element {
  const { updateItem } = useScopeStore()
  const { addToast } = useUIStore()
  const titleInputRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState(item.title)
  const [contractRef, setContractRef] = useState(item.contract_ref ?? '')
  const [acceptance, setAcceptance] = useState(item.acceptance ?? '')
  const [notes, setNotes] = useState(item.notes ?? '')
  const [status, setStatus] = useState<ScopeStatus>(item.status)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const t = window.setTimeout(() => titleInputRef.current?.focus(), 0)
    return () => window.clearTimeout(t)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setError('标题为必填项')
      return
    }

    setIsSubmitting(true)
    setError(null)
    const result = await updateItem(item.id, projectId, {
      title: trimmedTitle,
      contract_ref: contractRef.trim() || null,
      acceptance: acceptance.trim() || null,
      notes: notes.trim() || null,
      status
    })
    setIsSubmitting(false)

    if (result.success) {
      addToast('success', `条目 ${item.id} 已保存`)
      onClose()
    } else {
      setError(result.error ?? '保存失败')
    }
  }

  return (
    <AppModal onClose={onClose}>
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div>
          <h2 className="font-semibold text-gray-900">编辑范围条目</h2>
          <p className="text-xs text-gray-500 mt-0.5 font-mono">{item.id}</p>
        </div>
        <button type="button" onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
        <Field label="标题 *" value={title} onChange={setTitle} placeholder="功能点描述" inputRef={titleInputRef} />
        <Field label="合同引用" value={contractRef} onChange={setContractRef} placeholder="合同章节或条款" />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">验收标准</label>
          <textarea
            value={acceptance}
            onChange={e => setAcceptance(e.target.value)}
            rows={3}
            placeholder="可验收的完成标准"
            className={`${inputClass} resize-none`}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={2}
            placeholder="内部备注（可选）"
            className={`${inputClass} resize-none`}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">状态</label>
          <select
            value={status}
            onChange={e => setStatus(e.target.value as ScopeStatus)}
            className={inputClass}
          >
            {SCOPE_STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{SCOPE_STATUS_LABELS[s]?.zh ?? s}</option>
            ))}
          </select>
          {status === 'delivered' && (
            <p className="text-xs text-amber-600 mt-1">标为「已交付」前须至少绑定 1 个证据</p>
          )}
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-sm bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {isSubmitting ? '保存中...' : '保存'}
          </button>
        </div>
      </form>
    </AppModal>
  )
}

function Field({ label, value, onChange, placeholder, inputRef }: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  inputRef?: React.RefObject<HTMLInputElement>
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputClass}
        autoComplete="off"
      />
    </div>
  )
}
