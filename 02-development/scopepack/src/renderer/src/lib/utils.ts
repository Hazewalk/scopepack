/**
 * 通用工具函数
 *
 * cn()：合并 Tailwind class 字符串（clsx + tailwind-merge）
 *   用法：cn('px-4 py-2', isActive && 'bg-indigo-600', className)
 *   tailwind-merge 解决同类 class 冲突（如 'p-2 p-4' → 'p-4'）
 */

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

/** 格式化 ISO 8601 时间戳为本地可读字符串 */
export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    })
  } catch {
    return iso
  }
}

/** 格式化字节数为人类可读大小（如 1.2 MB） */
export function formatBytes(bytes: number | null): string {
  if (bytes === null || bytes === 0) return '-'
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIdx = 0
  while (size >= 1024 && unitIdx < units.length - 1) {
    size /= 1024
    unitIdx++
  }
  return `${size.toFixed(1)} ${units[unitIdx]}`
}

/**
 * 建议下一个版本号（patch 递增）
 * 例如："v1.0.2" → "v1.0.3"
 */
export function suggestNextVersion(lastVersion: string | null): string {
  if (!lastVersion) return 'v1.0.0'
  const match = lastVersion.match(/^v?(\d+)\.(\d+)\.(\d+)$/)
  if (!match) return lastVersion
  const [, major, minor, patch] = match
  return `v${major}.${minor}.${parseInt(patch) + 1}`
}

/** 截断过长路径，保留尾部（用于 UI 显示证据路径） */
export function truncatePath(fullPath: string, maxLength = 50): string {
  if (fullPath.length <= maxLength) return fullPath
  const parts = fullPath.replace(/\\/g, '/').split('/')
  let result = '...'
  for (let i = parts.length - 1; i >= 0; i--) {
    const candidate = '.../' + parts.slice(i).join('/')
    if (candidate.length <= maxLength) result = candidate
    else break
  }
  return result
}
