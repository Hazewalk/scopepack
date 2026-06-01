/**
 * 文档生成服务（Mustache 模板引擎）
 *
 * 职责：
 *   将 templates/*.mustache 模板与项目数据合并，生成最终的 Markdown 文档。
 *
 * 支持的文档（共 8 个，4种 × 中/英文）：
 *   README.zh-CN.md / README.en-US.md
 *   ACCEPTANCE.zh-CN.md / ACCEPTANCE.en-US.md
 *   SCOPE_TABLE.zh-CN.md / SCOPE_TABLE.en-US.md
 *   CREDENTIALS_HANDOFF.zh-CN.md / CREDENTIALS_HANDOFF.en-US.md
 *
 * 模板变量遵循 VARIABLES_SCHEMA.md 中的 snake_case 规范。
 */

import Mustache from 'mustache'
import fs from 'fs'
import path from 'path'
import { app } from 'electron'
import type { Project, ScopeItemWithEvidence } from '../../preload/api-types'

/** 应用模板目录：打包后从 extraResources 加载 */
function getTemplatesDir(): string {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'templates')
  }
  // 开发模式下从项目根目录的 templates/ 加载
  return path.join(app.getAppPath(), 'templates')
}

/** 读取模板文件内容 */
function loadTemplate(filename: string): string {
  const templatePath = path.join(getTemplatesDir(), filename)
  if (!fs.existsSync(templatePath)) {
    throw new Error(`模板文件不存在：${templatePath}`)
  }
  return fs.readFileSync(templatePath, 'utf-8')
}

/** 状态枚举的中文/英文映射，用于文档中的可读标签 */
const STATUS_LABEL_ZH: Record<string, string> = {
  not_started: '未开始',
  in_progress: '进行中',
  delivered: '已交付',
  deferred: '延期',
  out_of_scope: '不在本次'
}
const STATUS_LABEL_EN: Record<string, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  delivered: 'Delivered',
  deferred: 'Deferred',
  out_of_scope: 'Out of Scope'
}

/**
 * 将 scope items 数据整理为 Mustache 模板变量
 * evidence_json 是 SQLite json_group_array 返回的 JSON 字符串，需要解析
 */
function buildScopeItemsForTemplate(items: ScopeItemWithEvidence[], lang: 'zh' | 'en') {
  return items.map(item => {
    const evidenceList = typeof item.evidence_json === 'string'
      ? JSON.parse(item.evidence_json).filter((e: any) => e.id !== null)
      : (item.evidence_list ?? [])

    return {
      ...item,
      status_label: lang === 'zh'
        ? STATUS_LABEL_ZH[item.status] ?? item.status
        : STATUS_LABEL_EN[item.status] ?? item.status,
      acceptance_lines: item.acceptance
        ? item.acceptance.split(';').map(s => s.trim()).filter(Boolean)
        : [],
      contract_ref_list: item.contract_ref
        ? item.contract_ref.split(';').map(s => s.trim()).filter(Boolean)
        : [],
      evidence_list: evidenceList,
      has_evidence: evidenceList.length > 0,
      is_delivered: item.status === 'delivered'
    }
  })
}

/**
 * 构建 Mustache 渲染所需的完整数据上下文
 */
function buildTemplateContext(project: Project, items: ScopeItemWithEvidence[], lang: 'zh' | 'en') {
  const now = new Date()
  return {
    // 项目信息
    client_name: project.client_name,
    project_name: project.project_name,
    live_url: project.live_url ?? '',
    staging_url: project.staging_url ?? '',
    vendor_name: project.vendor_name ?? '',
    vendor_email: project.vendor_email ?? '',
    env_requirements: project.env_requirements ?? '',
    deploy_steps: project.deploy_steps ?? '',
    accept_env: project.accept_env ?? '',
    // 导出时间
    export_date: now.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US'),
    export_datetime: now.toISOString(),
    // 统计
    total_scope_count: items.length,
    delivered_count: items.filter(i => i.status === 'delivered').length,
    // 范围条目（带语言标签）
    scope_items: buildScopeItemsForTemplate(items, lang)
  }
}

/** 生成单个文档 */
export function generateDoc(
  templateName: string,
  project: Project,
  items: ScopeItemWithEvidence[],
  lang: 'zh' | 'en'
): string {
  const template = loadTemplate(templateName)
  const context = buildTemplateContext(project, items, lang)
  return Mustache.render(template, context)
}

/** 生成所有 8 个文档，返回文档名到内容的映射 */
export async function generateAllDocs(
  project: Project,
  items: ScopeItemWithEvidence[]
): Promise<Record<string, string>> {
  const docs: Record<string, string> = {}

  const templates: Array<{ name: string; file: string; lang: 'zh' | 'en' }> = [
    { name: 'README.zh-CN.md',              file: 'README.zh-CN.mustache',              lang: 'zh' },
    { name: 'README.en-US.md',              file: 'README.en-US.mustache',              lang: 'en' },
    { name: 'ACCEPTANCE.zh-CN.md',          file: 'ACCEPTANCE.zh-CN.mustache',          lang: 'zh' },
    { name: 'ACCEPTANCE.en-US.md',          file: 'ACCEPTANCE.en-US.mustache',          lang: 'en' },
    { name: 'SCOPE_TABLE.zh-CN.md',         file: 'SCOPE_TABLE.zh-CN.mustache',         lang: 'zh' },
    { name: 'SCOPE_TABLE.en-US.md',         file: 'SCOPE_TABLE.en-US.mustache',         lang: 'en' },
    { name: 'CREDENTIALS_HANDOFF.zh-CN.md', file: 'CREDENTIALS_HANDOFF.zh-CN.mustache', lang: 'zh' },
    { name: 'CREDENTIALS_HANDOFF.en-US.md', file: 'CREDENTIALS_HANDOFF.en-US.mustache', lang: 'en' }
  ]

  for (const t of templates) {
    try {
      docs[t.name] = generateDoc(t.file, project, items, t.lang)
    } catch (err) {
      docs[t.name] = `<!-- 模板生成失败：${String(err)} -->`
    }
  }

  return docs
}
