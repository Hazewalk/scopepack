/**
 * 全局 window 类型扩展
 *
 * 声明 contextBridge 暴露的 window.scopepack 命名空间，
 * 让 TypeScript 在 Renderer 中知道这个 API 的存在与类型。
 *
 * 与 src/preload/index.ts 中的 exposeInMainWorld('scopepack', api) 对应。
 */

import type { ScopePackAPI } from './scopepack-api'

declare global {
  interface Window {
    /** ScopePack IPC API，由 Preload contextBridge 注入 */
    scopepack?: ScopePackAPI
  }
}

export {}
