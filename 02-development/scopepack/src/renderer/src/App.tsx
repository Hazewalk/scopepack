/**
 * 根组件 + 客户端路由
 *
 * ScopePack 是单页应用（无 URL 路由），用 UI Store 中的 currentPage
 * 做简单的页面切换。不引入 react-router，保持轻量。
 *
 * 页面树：
 *   startup          → 启动页（最近项目列表）
 *   new-project      → 新建项目向导（3步）
 *   scope-items      → 范围清单页
 *   mapping-workbench→ 映射工作台（三栏布局）
 *   history          → 历史与留痕页
 *
 * 全局浮层（不属于某一页面）：
 *   ExportModal      → 导出配置弹窗
 *   ToastContainer   → 右下角通知栈
 */

import React from 'react'
import { useUIStore } from '@renderer/stores/ui-store'
import StartupPage from '@renderer/pages/StartupPage'
import NewProjectWizard from '@renderer/pages/NewProjectWizard'
import ScopeItemsPage from '@renderer/pages/ScopeItemsPage'
import MappingWorkbench from '@renderer/pages/MappingWorkbench'
import HistoryPage from '@renderer/pages/HistoryPage'
import ExportModal from '@renderer/components/ExportModal'
import ToastContainer from '@renderer/components/ToastContainer'

export default function App(): React.JSX.Element {
  const currentPage = useUIStore(s => s.currentPage)
  const isExportModalOpen = useUIStore(s => s.isExportModalOpen)

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50">
      {/* ── 页面路由 ──────────────────────────────────────────────────── */}
      {currentPage === 'startup'           && <StartupPage />}
      {currentPage === 'new-project'       && <NewProjectWizard />}
      {currentPage === 'scope-items'       && <ScopeItemsPage />}
      {currentPage === 'mapping-workbench' && <MappingWorkbench />}
      {currentPage === 'history'           && <HistoryPage />}

      {/* ── 全局浮层 ──────────────────────────────────────────────────── */}
      {isExportModalOpen && <ExportModal />}
      <ToastContainer />
    </div>
  )
}
