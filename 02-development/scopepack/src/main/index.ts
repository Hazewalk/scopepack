/**
 * Electron Main 进程入口
 *
 * 职责：
 *   1. 管理应用生命周期（ready / window-all-closed / activate）
 *   2. 创建并管理 BrowserWindow
 *   3. 初始化数据库
 *   4. 注册所有 IPC 频道处理器
 *
 * 安全策略（遵循 Electron 安全最佳实践）：
 *   - contextIsolation: true   渲染进程无法直接访问 Node.js API
 *   - nodeIntegration: false   渲染进程不运行 Node.js 代码
 *   - 所有敏感操作通过 Preload contextBridge 暴露的 IPC 接口完成
 */

import { app, BrowserWindow, shell } from 'electron'
import fs from 'fs'
import path from 'path'
import { initDatabase } from './db'
import { registerProjectHandlers } from './ipc/project'
import { registerScopeItemHandlers } from './ipc/scope-item'
import { registerEvidenceHandlers } from './ipc/evidence'
import { registerImportHandlers } from './ipc/import'
import { registerExportHandlers } from './ipc/export'
import { registerPreflightHandlers } from './ipc/preflight'
import { registerDocsHandlers } from './ipc/docs'
import { registerHistoryHandlers } from './ipc/history'

let mainWindow: BrowserWindow | null = null

/** 生产构建后的 renderer 入口（与 out/renderer/index.html 对应） */
const RENDERER_INDEX = path.join(__dirname, '../renderer/index.html')

function resolvePreloadPath(): string {
  const preloadPath = path.resolve(__dirname, '../preload/index.js')
  if (!fs.existsSync(preloadPath)) {
    throw new Error(`[ScopePack] Preload 脚本不存在: ${preloadPath}`)
  }
  return preloadPath
}

function createWindow(): void {
  const preloadPath = resolvePreloadPath()

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    title: 'ScopePack',
    // titleBarStyle: 'hiddenInset', // macOS 原生标题栏（按需开启）
    webPreferences: {
      // preload 脚本桥接 Main 与 Renderer，是唯一暴露 Node.js 能力的通道
      preload: preloadPath,
      contextIsolation: true,   // 渲染进程与 preload 上下文隔离
      nodeIntegration: false,   // 渲染进程不允许直接使用 Node.js
      sandbox: true             // SQLite 在 Main 进程；Preload 仅需 ipcRenderer
    }
  })

  mainWindow.webContents.on('preload-error', (_event, scriptPath, error) => {
    console.error('[ScopePack] preload-error', scriptPath, error)
  })

  // electron-vite 2.x：开发时注入 ELECTRON_RENDERER_URL；生产加载 out/renderer/index.html
  // 勿使用已废弃的 MAIN_WINDOW_VITE_*（构建后未替换会导致空白窗口）
  const rendererUrl = process.env.ELECTRON_RENDERER_URL
  if (!app.isPackaged && rendererUrl) {
    mainWindow.loadURL(rendererUrl)
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    void mainWindow.loadFile(RENDERER_INDEX)
  }

  // 加载失败时写入主进程日志，便于排查打包后白屏
  mainWindow.webContents.on('did-fail-load', (_event, code, desc, url) => {
    console.error('[ScopePack] did-fail-load', { code, desc, url, RENDERER_INDEX })
  })

  // 设置 SCOPEPACK_DEVTOOLS=1 可在安装包中打开 DevTools（仅调试用）
  if (process.env.SCOPEPACK_DEVTOOLS === '1') {
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  }

  // 外部链接（如 live_url）在系统浏览器中打开，而不是在 Electron 内打开
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// ── 应用生命周期 ──────────────────────────────────────────────────────────

app.whenReady().then(() => {
  // 1. 初始化 SQLite 数据库（建表 + 迁移）
  initDatabase()

  // 2. 注册所有 IPC 频道（必须在窗口创建前完成，避免 race condition）
  registerProjectHandlers()
  registerScopeItemHandlers()
  registerEvidenceHandlers()
  registerImportHandlers()
  registerExportHandlers()
  registerPreflightHandlers()
  registerDocsHandlers()
  registerHistoryHandlers()

  // 3. 创建主窗口
  createWindow()
})

// macOS：关闭所有窗口后不退出应用（遵循 macOS 惯例）
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// macOS：点击 Dock 图标时若无窗口则重新创建
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})
