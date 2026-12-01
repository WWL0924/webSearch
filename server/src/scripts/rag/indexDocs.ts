// 文档处理和向量入库脚本
import {
  embeddingChunks
} from '../../services/rag/embedding.js'
import readAndChunkDocs from '../../services/rag/readAndChunkDocs.js'
import { syncSourceChunks } from '../../services/rag/syncSourceChunks.js'
import { getCollection } from '../../services/rag/chromaClient.js'


async function indexDocs() {
  // 需要建立索引的官方文档目录
  const rootDirs = [
    'data\\docs\\react',
    'data\\docs\\vite',
    'data\\docs\\mdn',
    'data\\docs\\openai-agents-python',
    'data\\docs\\openai-agents-js',
    'data\\docs\\fastapi',
    'data\\docs\\k8s',
    'data\\docs\\typescript',
    'data\\docs\\nodejs'
  ]

  // 读取文档、清洗内容，并切成 chunks
  const chunkGroups = await Promise.all(
    rootDirs.map(rootDir => readAndChunkDocs(rootDir))
  )
  if (chunkGroups.some(chunks => chunks.length === 0)) {
    throw new Error('存在未生成片段的文档来源，停止同步')
  }
  for (const [index, chunks] of chunkGroups.entries()) {
    if (chunks.some(chunk => chunk.metadata.source !== rootDirs[index])) {
      throw new Error(`${rootDirs[index]}: 片段来源不一致，停止同步`)
    }
  }
  const allIds = chunkGroups.flat().map(chunk => chunk.id)
  if (new Set(allIds).size !== allIds.length) {
    throw new Error('基础来源中存在重复片段 ID，停止同步')
  }
  console.log('1indexDocs------------切分完毕')

  // 检查各来源是否成功生成 chunks
  rootDirs.forEach((rootDir, index) => {
    console.log(rootDir, chunkGroups[index]?.length)
  })

  // 主检索库只存正文 chunk，代码块 chunk 存到独立 collection，按正文命中的章节关联检索
  const allChunks = chunkGroups.flat()
  const textChunks = allChunks.filter(chunk => chunk.metadata.type !== 'code')
  const codeChunks = allChunks.filter(chunk => chunk.metadata.type === 'code')

  // 调用 embedding.js，把 chunks 转成向量
  // 同步时只对新增或变化的片段生成向量。
  // console.log('2indexDocs-------------embedding')


  // 存入 Chroma 向量数据库
  // 只有真正写入 Chroma，新的 metadata 才会在检索时生效。
  // 先删除旧 chunks，避免旧 metadata 与新索引混在一起。
  // 上一句是旧版全量重建的说明；现在仅在当前来源写入成功后清理过期片段。
  for (const source of rootDirs) {
    const groups = [
      ['knowledge-base', textChunks.filter(chunk => chunk.metadata.source === source)],
      ['code-examples', codeChunks.filter(chunk => chunk.metadata.source === source)],
    ] as const
    for (const [collectionName, chunks] of groups) {
      const collection = await getCollection(collectionName)
      const result = await syncSourceChunks(source, chunks, collection, embeddingChunks)
      console.log(`${source}/${collectionName}: ${result.total} 条，更新 ${result.updated} 条，清理 ${result.removed} 条`)
    }
  }
  console.log('31indexDocs------------存入向量数据库')
}

// 执行索引任务，出错时打印错误信息
indexDocs().catch(error => {
  console.error(error)
  process.exitCode = 1
})



// 后面可以在 server/package.json 里添加脚本命令
// 例如 npm run index:docs，专门用于重建向量索引
