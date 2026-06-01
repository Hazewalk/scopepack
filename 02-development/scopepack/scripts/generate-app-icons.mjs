/**
 * 从品牌色块生成应用图标（icon.ico / icon.icns）及 DMG 背景图。
 * 运行：node scripts/generate-app-icons.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import png2icons from 'png2icons'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const resourcesDir = path.join(__dirname, '..', 'resources')

const BRAND = '#4f46e5'
const BRAND_DARK = '#312e81'

/** 256×256 主图标：圆角矩形 + 简化的「交付包」折角 */
async function createMasterPng() {
  const size = 256
  const r = 48
  const svg = `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${BRAND}"/>
      <stop offset="100%" stop-color="${BRAND_DARK}"/>
    </linearGradient>
  </defs>
  <rect x="16" y="16" width="224" height="224" rx="${r}" fill="url(#bg)"/>
  <rect x="72" y="88" width="112" height="96" rx="12" fill="#ffffff" opacity="0.95"/>
  <path d="M72 100 L128 72 L184 100" fill="none" stroke="#e0e7ff" stroke-width="8" stroke-linejoin="round"/>
  <rect x="96" y="120" width="64" height="8" rx="4" fill="${BRAND}" opacity="0.35"/>
  <rect x="96" y="140" width="48" height="8" rx="4" fill="${BRAND}" opacity="0.25"/>
  <rect x="96" y="160" width="56" height="8" rx="4" fill="${BRAND}" opacity="0.25"/>
</svg>`

  return sharp(Buffer.from(svg)).png().toBuffer()
}

async function createDmgBackground() {
  const w = 540
  const h = 380
  const svg = `
<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#eef2ff"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <text x="270" y="200" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif"
        font-size="28" font-weight="600" fill="#312e81">ScopePack</text>
  <text x="270" y="236" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif"
        font-size="14" fill="#6366f1">将交付范围结构化并一键导出</text>
</svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

async function main() {
  fs.mkdirSync(resourcesDir, { recursive: true })

  const png = await createMasterPng()
  fs.writeFileSync(path.join(resourcesDir, 'icon.png'), png)

  const ico = png2icons.createICO(png, png2icons.BILINEAR, 0, false)
  if (!ico) throw new Error('Failed to create icon.ico')
  fs.writeFileSync(path.join(resourcesDir, 'icon.ico'), ico)

  const icns = png2icons.createICNS(png, png2icons.BILINEAR, 0)
  if (!icns) throw new Error('Failed to create icon.icns')
  fs.writeFileSync(path.join(resourcesDir, 'icon.icns'), icns)

  const dmgBg = await createDmgBackground()
  fs.writeFileSync(path.join(resourcesDir, 'dmg-background.png'), dmgBg)

  console.log('Generated: resources/icon.png, icon.ico, icon.icns, dmg-background.png')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
