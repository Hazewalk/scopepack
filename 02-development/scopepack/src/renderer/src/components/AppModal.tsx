/**
 * 应用级模态框：挂载到 document.body，遮罩与内容分离，避免 Electron 下无法 focus 输入框。
 */

import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'

interface AppModalProps {
  children: React.ReactNode
  onClose: () => void
  closeOnBackdrop?: boolean
  panelClassName?: string
}

export default function AppModal({
  children,
  onClose,
  closeOnBackdrop = true,
  panelClassName = 'max-w-md'
}: AppModalProps): React.JSX.Element {
  useEffect(() => {
    document.querySelectorAll('body > input[type="file"]').forEach(el => el.remove())

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return createPortal(
    <div className="fixed inset-0 z-[200]" role="presentation">
      <div
        className="absolute inset-0 bg-black/40"
        aria-hidden
        onMouseDown={closeOnBackdrop ? onClose : undefined}
      />
      <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none overflow-y-auto">
        <div
          className={`pointer-events-auto bg-white rounded-2xl shadow-2xl w-full mx-4 overflow-hidden flex flex-col ${panelClassName}`}
          role="dialog"
          aria-modal="true"
          onMouseDown={e => e.stopPropagation()}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}
