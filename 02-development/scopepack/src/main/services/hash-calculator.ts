/**
 * 哈希计算服务
 *
 * 使用 Node.js 内置 crypto 模块（无额外依赖）流式计算文件的 SHA-256 哈希。
 * 流式读取避免大文件一次性加载到内存。
 *
 * 仅在用户勾选"计算文件哈希"时调用（导出时可选）。
 */

import crypto from 'crypto'
import fs from 'fs'

/**
 * 计算单个文件的 SHA-256 哈希（16 进制字符串）
 * @param filePath 文件绝对路径
 * @returns 哈希字符串，或 null（文件不存在/读取失败时）
 */
export function calculateFileSha256(filePath: string): Promise<string | null> {
  return new Promise((resolve) => {
    if (!fs.existsSync(filePath)) {
      resolve(null)
      return
    }

    const hash = crypto.createHash('sha256')
    const stream = fs.createReadStream(filePath)

    stream.on('data', (chunk) => hash.update(chunk))
    stream.on('end', () => resolve(hash.digest('hex')))
    stream.on('error', (err) => {
      console.error(`[Hash] 计算失败：${filePath}`, err)
      resolve(null)
    })
  })
}

/**
 * 批量计算多个文件的 SHA-256，返回 path→hash 映射
 * @param filePaths 文件路径数组
 */
export async function calculateBatchSha256(
  filePaths: string[]
): Promise<Record<string, string | null>> {
  const results: Record<string, string | null> = {}
  // 并发计算，但限制并发数量避免文件描述符耗尽
  const CONCURRENCY = 8
  for (let i = 0; i < filePaths.length; i += CONCURRENCY) {
    const batch = filePaths.slice(i, i + CONCURRENCY)
    const hashes = await Promise.all(batch.map(p => calculateFileSha256(p)))
    batch.forEach((p, idx) => { results[p] = hashes[idx] })
  }
  return results
}
