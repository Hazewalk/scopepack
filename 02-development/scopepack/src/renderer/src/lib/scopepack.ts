import type { ScopePackAPI } from '@renderer/types/scopepack-api'
import type { CsvPickResult } from '@renderer/types'

/**
 * 安全访问 Preload 注入的 window.scopepack API。
 * 若在浏览器中直接打开 Vite 开发地址，window.scopepack 不存在。
 */
export function getScopepackApi(): ScopePackAPI {
  const api = window.scopepack
  if (!api) {
    throw new Error(
      '无法访问 ScopePack 接口（window.scopepack 未注入）。' +
        '请使用 npm run dev 或安装包启动应用，不要单独在浏览器打开 localhost 开发地址。'
    )
  }
  return api
}

export function hasScopepackApi(): boolean {
  return typeof window.scopepack !== 'undefined'
}

/** 单次文件选择（由用户点击触发，勿在 useEffect 中自动调用，避免 React StrictMode 弹两次窗） */
export function pickCsvViaFileInput(): Promise<{ fileName: string; text: string } | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.csv,text/csv'

    let settled = false
    const finish = (value: { fileName: string; text: string } | null) => {
      if (settled) return
      settled = true
      input.remove()
      resolve(value)
    }

    input.addEventListener('change', async () => {
      const file = input.files?.[0]
      if (!file) {
        finish(null)
        return
      }
      const raw = await file.text()
      const text = raw.replace(/^\uFEFF/, '')
      finish({ fileName: file.name, text })
    })

    // Chromium / Electron：用户按 Esc 取消选择
    input.addEventListener('cancel', () => finish(null))

    input.style.cssText = 'position:fixed;left:-9999px;width:1px;height:1px;opacity:0'
    document.body.appendChild(input)
    input.click()
    window.setTimeout(() => {
      if (input.parentElement) input.remove()
    }, 30_000)
  })
}

/**
 * 选择 CSV 并用 Main 的 parse_csv 校验（仅解析，不写库）。
 */
export async function pickAndParseCsv(): Promise<CsvPickResult | null> {
  const api = getScopepackApi()
  const picked = await pickCsvViaFileInput()
  if (!picked) return null
  const parsed = await api.importCsv.parseCsv(picked.text)
  return { fileName: picked.fileName, ...parsed }
}
