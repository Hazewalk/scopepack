/**
 * IPC 频道：export:*
 *
 * 负责整个导出流程：
 *   export:choose_dir → 打开目录选择对话框，返回用户选择的路径
 *   export:package    → 执行完整导出（生成文档 → 复制证据 → 写清单 → 写记录 → 可选 zip）
 *
 * 导出产物目录结构：
 *   {project_name}_v{version}_{date}/
 *     01_Source/        ← purpose=source 的证据文件/目录
 *     02_Deploy/        ← purpose=deploy_script 的证据
 *     03_Docs/          ← 生成的 Markdown 文档 + DELIVERY_MANIFEST.csv + DELIVERY_RECORD.json
 *     04_Proof/         ← purpose=proof 的证据
 *
 * 注意：purpose=docs 和 purpose=other 的证据也放入 03_Docs/，
 *       具体路径映射逻辑在 Exporter 服务中实现。
 */

import { ipcMain, dialog, BrowserWindow } from 'electron'
import { getDb } from '../db'
import { runExport } from '../services/exporter'
import type { ExportOptions } from '../../preload/api-types'

export function registerExportHandlers(): void {
  // ── export:choose_dir ─────────────────────────────────────────────────
  // 调用系统文件对话框，让用户选择导出输出目录
  ipcMain.handle('export:choose_dir', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(win!, {
      title: '选择导出目录',
      properties: ['openDirectory', 'createDirectory']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  // ── export:choose_file ────────────────────────────────────────────────
  // 用于证据绑定时选择单个文件
  ipcMain.handle('export:choose_file', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(win!, {
      title: '选择证据文件',
      properties: ['openFile']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  // ── export:choose_folder ──────────────────────────────────────────────
  // 用于证据绑定时选择目录
  ipcMain.handle('export:choose_folder', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(win!, {
      title: '选择证据目录',
      properties: ['openDirectory']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  // ── export:package ────────────────────────────────────────────────────
  // 核心导出逻辑，委托给 Exporter 服务处理
  ipcMain.handle('export:package', async (_event, projectId: string, options: ExportOptions) => {
    const db = getDb()

    const project = db.prepare(`SELECT * FROM projects WHERE id = ?`).get(projectId)
    if (!project) return { success: false, error: '项目不存在' }

    try {
      const result = await runExport(db, project as any, options)
      return { success: true, ...result }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      return { success: false, error: message }
    }
  })
}
