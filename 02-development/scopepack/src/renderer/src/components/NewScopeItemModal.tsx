/**
 * 手动新增范围条目弹窗
 */

import React, { useEffect, useRef, useState } from 'react'
import AppModal from '@renderer/components/AppModal'
import { useScopeStore } from '@renderer/stores/scope-store'
import { useUIStore } from '@renderer/stores/ui-store'
import { SCOPE_STATUS_LABELS } from '@renderer/types'
import type { ScopeStatus } from '@renderer/types'
import { X as XMarkIcon } from 'lucide-react'

const STATUS_OPTIONS = Object.keys(SCOPE_STATUS_LABELS) as ScopeStatus[]

const inputClass =
  'w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500'

interface Props {
  projectId: string
  onClose: () => void
}

export default function NewScopeItemModal({ projectId, onClose }: Props): React.JSX.Element {
  const { createItem } = useScopeStore()
  const { addToast } = useUIStore()
  const idInputRef = useRef<HTMLInputElement>(null)
  const [id, setId] = useState('')
  const [title, setTitle] = useState('')
  const [contractRef, setContractRef] = useState('')
  const [acceptance, setAcceptance] = useState('')
  const [status, setStatus] = useState<ScopeStatus>('not_started')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const t = window.setTimeout(() => idInputRef.current?.focus(), 0)
    return () => window.clearTimeout(t)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedId = id.trim()
    const trimmedTitle = title.trim()
    if (!trimmedId || !trimmedTitle) {
      setError('ID 和标题为必填项')
      return
    }

    setIsSubmitting(true)
    setError(null)
    const result = await createItem({
      id: trimmedId,
      project_id: projectId,
      title: trimmedTitle,
      contract_ref: contractRef.trim() || null,
      acceptance: acceptance.trim() || null,
      status,
      notes: null,
      source_id: null,
      import_batch_id: null,
      import_row: null
    })
    setIsSubmitting(false)

    if (result.success) {
      addToast('success', `条目 ${trimmedId} 已创建`)
      onClose()
    } else {
      setError(result.error ?? '创建失败')
    }
  }

  return (
    <AppModal onClose={onClose}>
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <h2 className="font-semibold text-gray-900">新增范围条目</h2>
        <button type="button" onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
        <Field
          label="条目 ID *"
          value={id}
          onChange={setId}
          placeholder="如：F-001"
          inputRef={idInputRef}
        />
        <Field label="标题 *" value={title} onChange={setTitle} placeholder="功能点描述" />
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
          <label className="block text-sm font-medium text-gray-700 mb-1.5">状态</label>
          <select
            value={status}
            onChange={e => setStatus(e.target.value as ScopeStatus)}
            className={inputClass}
          >
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{SCOPE_STATUS_LABELS[s]?.zh ?? s}</option>
            ))}
          </select>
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
            {isSubmitting ? '创建中...' : '创建'}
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
