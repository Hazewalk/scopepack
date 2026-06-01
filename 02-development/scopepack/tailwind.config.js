/**
 * Tailwind CSS 配置
 *
 * ScopePack UI Kit 设计规范：
 *   - 基础栅格：8px（默认 Tailwind 0.5=2px, 1=4px, 2=8px）
 *   - 主色：Indigo（合同/商务感，强调色）
 *   - 背景：Gray-50/White，文字 Gray-900
 *   - 状态色：Green=delivered, Yellow=in_progress, Red=not_started/error
 */

/** @type {import('tailwindcss').Config} */
module.exports = {
  // content：告诉 Tailwind 扫描哪些文件以 tree-shake 未使用的 class
  content: [
    './src/renderer/index.html',
    './src/renderer/src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        // 品牌主色：Indigo
        brand: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          900: '#312e81'
        }
      },
      fontFamily: {
        // 优先使用系统字体，避免额外字体加载延迟
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          '"Noto Sans SC"', // 中文备用
          'sans-serif'
        ],
        mono: [
          '"JetBrains Mono"',
          '"Cascadia Code"',
          'Consolas',
          '"Courier New"',
          'monospace'
        ]
      }
    }
  },
  plugins: []
}
