/**
 * 导出服务（核心业务逻辑）
 *
 * 完整导出流程：
 *   1. Preflight 检查（must_fix 不通过则终止）
 *   2. 生成所有 Markdown 文档（Mustache 渲染）
 *   3. 创建输出目录结构（01_Source / 02_Deploy / 03_Docs / 04_Proof）
 *   4. 将证据文件/目录复制到对应分区（可选：计算哈希）
 *   5. 生成并写入 DELIVERY_MANIFEST.csv
 *   6. 生成并写入 DELIVERY_RECORD.json
 *   7. 如选择 zip 格式：将目录压缩为 .zip
 *   8. 将历史记录写入 export_history 表
 *
 * 目录命名：{project_name}_v{version}_{YYYY-MM-DD}（空格替换为下划线）
 */

import fs from 'fs'
import path from 'path'
import archiver from 'archiver'
import Papa from 'papaparse'
import { randomUUID } from 'crypto'
import type Database from 'better-sqlite3'
import { generateAllDocs } from './document-generator'
import { runPreflightCheck } from './preflight-checker'
import { calculateFileSha256 } from './hash-calculator'
import { parseEvidenceJson } from './evidence-json'
import type { Project, ScopeItemWithEvidence, ExportOptions } from '../../preload/api-types'

/** purpose 到输出目录的映射 */
const PURPOSE_TO_DIR: Record<string, string> = {
  source: '01_Source',
  deploy_script: '02_Deploy',
  docs: '03_Docs',
  proof: '04_Proof',
  other: '01_Source'  // 未分类归入 Source
}

export interface ExportResult {
  outputPath: string
  recordId: string
  stats: Record<string, number>
  /** 绑定路径在本机不存在、未复制到交付包的证据条数 */
  missing_evidence_paths: number
}

export async function runExport(
  db: Database.Database,
  project: Project,
  options: ExportOptions
): Promise<ExportResult> {
  // ── Step 1: Preflight ──────────────────────────────────────────────────
  const preflight = runPreflightCheck(db, project.id)
  if (!preflight.can_export) {
    throw new Error(`Preflight 检查未通过（${preflight.must_fix.length} 个必须修复问题）`)
  }

  // ── Step 2: 查询完整 scope items + evidence ────────────────────────────
  const items = db.prepare(`
    SELECT s.*,
           json_group_array(json_object(
             'id', e.id, 'type', e.type, 'path', e.path,
             'purpose', e.purpose, 'mtime', e.mtime, 'size_bytes', e.size_bytes
           )) as evidence_json
    FROM scope_items s
    LEFT JOIN evidence e ON e.scope_item_id = s.id AND e.project_id = s.project_id
    WHERE s.project_id = ?
    GROUP BY s.id, s.project_id
  `).all(project.id) as ScopeItemWithEvidence[]

  // ── Step 3: 生成 Markdown 文档 ─────────────────────────────────────────
  const docs = await generateAllDocs(project, items)

  // ── Step 4: 创建输出目录 ───────────────────────────────────────────────
  const date = new Date().toISOString().slice(0, 10)  // YYYY-MM-DD
  const dirName = `${project.project_name}_v${options.version}_${date}`.replace(/\s+/g, '_')
  const outputDir = path.join(options.output_path, dirName)

  fs.mkdirSync(path.join(outputDir, '01_Source'), { recursive: true })
  fs.mkdirSync(path.join(outputDir, '02_Deploy'), { recursive: true })
  fs.mkdirSync(path.join(outputDir, '03_Docs'),   { recursive: true })
  fs.mkdirSync(path.join(outputDir, '04_Proof'),  { recursive: true })

  // ── Step 5: 写入 Markdown 文档到 03_Docs/ ─────────────────────────────
  for (const [filename, content] of Object.entries(docs)) {
    fs.writeFileSync(path.join(outputDir, '03_Docs', filename), content, 'utf-8')
  }

  // ── Step 6: 复制证据并构建 manifest 条目 ──────────────────────────────
  const manifestRows: any[] = []
  let evidenceCountTotal = 0
  let missingEvidencePaths = 0

  for (const item of items) {
    const evidenceList = parseEvidenceJson(item.evidence_json)

    for (const ev of evidenceList) {
      evidenceCountTotal++
      const targetDir = path.join(outputDir, PURPOSE_TO_DIR[ev.purpose] ?? '01_Source')

      let destPath: string
      let sha256: string | null = null

      if (!fs.existsSync(ev.path)) {
        missingEvidencePaths++
        continue
      }

      if (ev.type === 'file') {
        const basename = path.basename(ev.path)
        destPath = path.join(targetDir, basename)
        fs.copyFileSync(ev.path, destPath)

        if (options.compute_hashes) {
          sha256 = await calculateFileSha256(destPath)
        }

        const stat = fs.statSync(destPath)
        manifestRows.push({
          path: path.relative(outputDir, destPath).replace(/\\/g, '/'),
          type: 'file',
          size_bytes: stat.size,
          mtime: stat.mtime.toISOString(),
          sha256: sha256 ?? '',
          purpose: ev.purpose
        })
      } else if (ev.type === 'folder') {
        const basename = path.basename(ev.path)
        destPath = path.join(targetDir, basename)
        fs.cpSync(ev.path, destPath, { recursive: true })

        manifestRows.push({
          path: path.relative(outputDir, destPath).replace(/\\/g, '/'),
          type: 'folder',
          size_bytes: 0,
          mtime: new Date().toISOString(),
          sha256: '',
          purpose: ev.purpose
        })
      }
    }
  }

  // ── Step 7: 写入 DELIVERY_MANIFEST.csv ────────────────────────────────
  const manifestCsv = Papa.unparse(manifestRows, { header: true })
  fs.writeFileSync(path.join(outputDir, '03_Docs', 'DELIVERY_MANIFEST.csv'), manifestCsv, 'utf-8')

  // ── Step 8: 构建并写入 DELIVERY_RECORD.json ────────────────────────────
  const recordId = randomUUID()
  const stats = {
    total_scope_count: items.length,
    delivered_count: items.filter(i => i.status === 'delivered').length,
    evidence_count_total: evidenceCountTotal,
    files_count_total: manifestRows.filter(r => r.type === 'file').length,
    errors_count: preflight.must_fix.length,
    warnings_count: preflight.recommended.length + (missingEvidencePaths > 0 ? 1 : 0),
    missing_evidence_paths: missingEvidencePaths
  }

  const deliveryRecord = {
    schema_version: '0.1',
    record_id: recordId,
    exported_at: new Date().toISOString(),
    project: {
      client_name: project.client_name,
      project_name: project.project_name,
      version: options.version,
      vendor_name: project.vendor_name ?? undefined,
      vendor_email: project.vendor_email ?? undefined,
      live_url: project.live_url ?? undefined
    },
    export: {
      output_path: outputDir,
      export_as: options.export_as,
      compute_hashes: options.compute_hashes,
      package_structure: ['01_Source', '02_Deploy', '03_Docs', '04_Proof'],
      document_naming: 'B'
    },
    stats,
    preflight: {
      must_fix: preflight.must_fix,
      recommended: preflight.recommended,
      ...(missingEvidencePaths > 0
        ? {
            export_notes: [
              `${missingEvidencePaths} 条证据路径在本机不存在，未写入交付包，请检查映射工作台中的绑定路径`
            ]
          }
        : {})
    },
    scope_items: items.map(item => {
      const evidenceList = parseEvidenceJson(item.evidence_json)
      return {
        id: item.id, title: item.title,
        contract_ref: item.contract_ref, acceptance: item.acceptance,
        status: item.status, notes: item.notes,
        evidence_list: evidenceList
      }
    })
  }

  fs.writeFileSync(
    path.join(outputDir, '03_Docs', 'DELIVERY_RECORD.json'),
    JSON.stringify(deliveryRecord, null, 2),
    'utf-8'
  )

  // ── Step 9: 可选 Zip 压缩 ─────────────────────────────────────────────
  let finalOutputPath = outputDir
  if (options.export_as === 'zip') {
    const zipPath = `${outputDir}.zip`
    await zipDirectory(outputDir, zipPath)
    // 压缩完成后删除原目录，只保留 zip
    fs.rmSync(outputDir, { recursive: true, force: true })
    finalOutputPath = zipPath
  }

  // ── Step 10: 写入导出历史 ──────────────────────────────────────────────
  db.prepare(`
    INSERT INTO export_history (id, project_id, version, exported_at, output_path,
      export_as, compute_hashes, stats_json, preflight_json, scope_snapshot_json)
    VALUES (@id, @project_id, @version, @exported_at, @output_path,
      @export_as, @compute_hashes, @stats_json, @preflight_json, @scope_snapshot_json)
  `).run({
    id: recordId,
    project_id: project.id,
    version: options.version,
    exported_at: deliveryRecord.exported_at,
    output_path: finalOutputPath,
    export_as: options.export_as,
    compute_hashes: options.compute_hashes ? 1 : 0,
    stats_json: JSON.stringify(stats),
    preflight_json: JSON.stringify(deliveryRecord.preflight),
    scope_snapshot_json: JSON.stringify(deliveryRecord.scope_items)
  })

  return { outputPath: finalOutputPath, recordId, stats, missing_evidence_paths: missingEvidencePaths }
}

/** 将目录压缩为 zip 文件（流式写入） */
function zipDirectory(sourceDir: string, destZip: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(destZip)
    const archive = archiver('zip', { zlib: { level: 6 } })

    output.on('close', resolve)
    archive.on('error', reject)

    archive.pipe(output)
    archive.directory(sourceDir, path.basename(sourceDir))
    archive.finalize()
  })
}
