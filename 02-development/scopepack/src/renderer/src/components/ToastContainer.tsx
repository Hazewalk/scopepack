/**
 * Toast 通知容器
 *
 * 固定在屏幕右下角，展示操作结果通知（成功/失败/警告/信息）。
 * 通知由 UIStore 的 addToast 触发，4 秒后自动消失。
 */

import React from 'react'
import { useUIStore } from '@renderer/stores/ui-store'
import {
  CheckCircleIcon,
  XCircleIcon,
  TriangleAlert as ExclamationTriangleIcon,
  Info as InformationCircleIcon,
  X as XMarkIcon
} from 'lucide-react'

const TOAST_STYLES = {
  success: { bg: 'bg-green-50 border-green-200',  text: 'text-green-800',  Icon: CheckCircleIcon },
  error:   { bg: 'bg-red-50 border-red-200',      text: 'text-red-800',    Icon: XCircleIcon },
  warning: { bg: 'bg-yellow-50 border-yellow-200',text: 'text-yellow-800', Icon: ExclamationTriangleIcon },
  info:    { bg: 'bg-blue-50 border-blue-200',    text: 'text-blue-800',   Icon: InformationCircleIcon }
}

export default function ToastContainer(): React.JSX.Element {
  const { toasts, removeToast } = useUIStore()

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => {
        const { bg, text, Icon } = TOAST_STYLES[toast.type]
        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg max-w-sm pointer-events-auto
              animate-in slide-in-from-right-5 ${bg}`}
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${text}`} />
            <p className={`text-sm flex-1 ${text}`}>{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className={`p-0.5 rounded ${text} opacity-60 hover:opacity-100`}
            >
              <XMarkIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
