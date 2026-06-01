/**
 * React 渲染进程入口
 * 挂载根组件到 #root DOM 节点
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { hasScopepackApi } from '@renderer/lib/scopepack'
import './styles/global.css'

if (!hasScopepackApi()) {
  console.error(
    '[ScopePack] window.scopepack 未注入。请通过 npm run dev 或安装包启动，勿在浏览器单独打开开发服务器。'
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
