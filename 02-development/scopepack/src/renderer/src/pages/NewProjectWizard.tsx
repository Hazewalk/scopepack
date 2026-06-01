/**
 * 新建项目向导（3步）
 *
 * Step 1：基本信息（客户名、项目名、版本号规则）
 * Step 2：交付信息（上线地址、供应商信息）
 * Step 3：确认创建
 *
 * 创建成功后自动跳转到 scope-items 页。
 *
 * 对应原型规格：Startup_And_Project_Wizard_Spec.zh-CN.md
 */

import React, { useState } from 'react'
import { useProjectStore } from '@renderer/stores/project-store'
import { useScopeStore } from '@renderer/stores/scope-store'
import { useUIStore } from '@renderer/stores/ui-store'
import type { Project } from '@renderer/types'

type ProjectPayload = Omit<Project, 'id' | 'created_at' | 'updated_at' | 'archived'>

/** 向导内表单状态：输入框一律用 string，避免 value=null 触发 React 警告 */
type WizardForm = {
  client_name: string
  project_name: string
  live_url: string
  staging_url: string
  vendor_name: string
  vendor_email: string
  env_requirements: string
  deploy_steps: string
  accept_env: string
  version_rule: 'semver'
}

const INITIAL_FORM: WizardForm = {
  client_name: '',
  project_name: '',
  live_url: '',
  staging_url: '',
  vendor_name: '',
  vendor_email: '',
  env_requirements: '',
  deploy_steps: '',
  accept_env: '',
  version_rule: 'semver'
}

function toProjectPayload(form: WizardForm): ProjectPayload {
  const opt = (s: string) => (s.trim() === '' ? null : s.trim())
  return {
    client_name: form.client_name.trim(),
    project_name: form.project_name.trim(),
    live_url: opt(form.live_url),
    staging_url: opt(form.staging_url),
    vendor_name: opt(form.vendor_name),
    vendor_email: opt(form.vendor_email),
    env_requirements: opt(form.env_requirements),
    deploy_steps: opt(form.deploy_steps),
    accept_env: opt(form.accept_env),
    version_rule: form.version_rule
  }
}

export default function NewProjectWizard(): React.JSX.Element {
  const { wizardStep, setWizardStep, navigateTo } = useUIStore()
  const { createProject, setCurrentProject } = useProjectStore()
  const { loadItems } = useScopeStore()
  const [form, setForm] = useState<WizardForm>(INITIAL_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const setField = (key: keyof WizardForm, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const handleCreate = async () => {
    if (!form.client_name || !form.project_name) {
      setError('客户名和项目名为必填项')
      return
    }
    setIsSubmitting(true)
    setError(null)
    try {
      const project = await createProject(toProjectPayload(form))
      setCurrentProject(project)
      await loadItems(project.id)
      setWizardStep(1)
      navigateTo('scope-items')
    } catch (err) {
      setError(String(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <header className="h-14 flex items-center px-6 border-b border-gray-200 bg-white shrink-0">
        <button
          onClick={() => { setWizardStep(1); navigateTo('startup') }}
          className="text-sm text-gray-500 hover:text-gray-700 mr-4"
        >
          ← 返回
        </button>
        <span className="font-semibold text-gray-900">新建项目</span>
      </header>

      <main className="flex-1 overflow-y-auto flex items-start justify-center py-12 px-6">
        <div className="w-full max-w-lg">
          {/* 步骤指示器 */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2, 3].map(step => (
              <React.Fragment key={step}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  wizardStep === step
                    ? 'bg-indigo-600 text-white'
                    : wizardStep > step
                    ? 'bg-indigo-100 text-indigo-600'
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  {step}
                </div>
                {step < 3 && <div className={`flex-1 h-0.5 ${wizardStep > step ? 'bg-indigo-200' : 'bg-gray-200'}`} />}
              </React.Fragment>
            ))}
          </div>

          {/* Step 1：基本信息 */}
          {wizardStep === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900">基本信息</h2>
              <FormField label="客户名 *" value={form.client_name} onChange={v => setField('client_name', v)} placeholder="如：ACME Inc." />
              <FormField label="项目名 *" value={form.project_name} onChange={v => setField('project_name', v)} placeholder="如：Website Revamp 2026" />
              <div className="flex justify-end">
                <button
                  onClick={() => { if (form.client_name && form.project_name) setWizardStep(2) }}
                  className="px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                  disabled={!form.client_name || !form.project_name}
                >
                  下一步
                </button>
              </div>
            </div>
          )}

          {/* Step 2：交付信息 */}
          {wizardStep === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900">交付信息（可选，稍后填写）</h2>
              <FormField label="上线地址" value={form.live_url} onChange={v => setField('live_url', v)} placeholder="https://example.com" />
              <FormField label="供应商姓名" value={form.vendor_name} onChange={v => setField('vendor_name', v)} placeholder="你的姓名或公司名" />
              <FormField label="供应商邮件" value={form.vendor_email} onChange={v => setField('vendor_email', v)} placeholder="you@example.com" type="email" />
              <div className="flex justify-between">
                <button onClick={() => setWizardStep(1)} className="px-5 py-2 text-sm text-gray-600 hover:text-gray-900">← 上一步</button>
                <button onClick={() => setWizardStep(3)} className="px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">下一步</button>
              </div>
            </div>
          )}

          {/* Step 3：确认 */}
          {wizardStep === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900">确认创建</h2>
              <div className="bg-gray-50 rounded-xl p-5 space-y-2 text-sm">
                <Row label="客户名" value={form.client_name} />
                <Row label="项目名" value={form.project_name} />
                {form.live_url && <Row label="上线地址" value={form.live_url} />}
                {form.vendor_name && <Row label="供应商" value={form.vendor_name} />}
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <div className="flex justify-between">
                <button onClick={() => setWizardStep(2)} className="px-5 py-2 text-sm text-gray-600 hover:text-gray-900">← 上一步</button>
                <button
                  onClick={handleCreate}
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isSubmitting ? '创建中...' : '创建项目'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

// ── 小型内部组件 ──────────────────────────────────────────────────────────

function FormField({ label, value, onChange, placeholder, type = 'text' }: {
  label: string; value: string; onChange: (v: string) => void
  placeholder?: string; type?: string
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
      />
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex">
      <span className="w-24 text-gray-500 shrink-0">{label}</span>
      <span className="text-gray-900 font-medium">{value}</span>
    </div>
  )
}
