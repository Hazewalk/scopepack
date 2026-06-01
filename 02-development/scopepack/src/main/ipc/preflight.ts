/**
 * IPC 频道：preflight:run
 *
 * 导出前的规则校验面板，分两级问题：
 *
 *   Must-fix（阻止导出）：
 *     R1: 状态为 delivered 但 evidence 数量为 0
 *
 *   Recommended（警告，允许导出）：
 *     R2: acceptance 为空
 *     R3: contract_ref 为空
 *
 * 返回结构与 DELIVERY_RECORD.json 的 preflight 字段一致，方便直接写入历史记录。
 */

import { ipcMain } from 'electron'
import { getDb } from '../db'
import { runPreflightCheck } from '../services/preflight-checker'
import type { PreflightIssue, PreflightResult } from '../../preload/api-types'

export type { PreflightIssue, PreflightResult }

export function registerPreflightHandlers(): void {
  ipcMain.handle('preflight:run', (_event, projectId: string): PreflightResult => {
    return runPreflightCheck(getDb(), projectId)
  })
}
