/**
 * electron-vite 构建配置
 *
 * electron-vite 将 Electron 应用的三个进程分开构建：
 *   - main:     Node.js 主进程（输出到 out/main）
 *   - preload:  预加载脚本，运行在渲染进程沙箱边界（输出到 out/preload）
 *   - renderer: React 渲染进程 SPA（输出到 out/renderer）
 *
 * 文档参考：https://electron-vite.org/guide/
 */

import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // ── Main 进程 ────────────────────────────────────────────────────────────
  main: {
    plugins: [
      // externalizeDepsPlugin：将 node_modules 依赖标记为外部依赖，
      // 避免打包进 main 进程产物，保持原生模块（better-sqlite3 等）正常工作
      externalizeDepsPlugin()
    ],
    build: {
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/main/index.ts')
        }
      }
    }
  },

  // ── Preload 脚本 ─────────────────────────────────────────────────────────
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/preload/index.ts')
        }
      }
    }
  },

  // ── Renderer 渲染进程（React SPA）────────────────────────────────────────
  renderer: {
    root: resolve(__dirname, 'src/renderer'),
    build: {
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/renderer/index.html')
        }
      }
    },
    plugins: [react()],
    resolve: {
      alias: {
        // @renderer → src/renderer/src，方便无相对路径导入
        '@renderer': resolve(__dirname, 'src/renderer/src')
      }
    }
  }
})
