import readAndChunkDocs from '../../services/rag/readAndChunkDocs.js'
import { embeddingChunks } from '../../services/rag/embedding.js'
import { getCollection } from '../../services/rag/chromaClient.js'

const source = 'data\\docs\\nodejs'
const chunks = readAndChunkDocs(source)
if (chunks.length === 0) throw new Error('Node.js 文档未生成片段')

const text = chunks.filter(chunk => chunk.metadata.type !== 'code')
const code = chunks.filter(chunk => chunk.metadata.type === 'code')
for (const [collectionName, group] of [['knowledge-base', text], ['code-examples', code]] as const) {
  const collection = await getCollection(collectionName)
  const existing = await collection.get({ where: { source }, include: ['metadatas'] })
  const version = group[0]?.metadata.version
  if (existing.metadatas.some(metadata => metadata?.version !== version)) {
    throw new Error(`${collectionName} 已有不同版本的 Node.js 片段，停止写入以免混用版本`)
  }
  const expectedIds = new Set(group.map(chunk => chunk.id))
  for (let offset = 0; offset < group.length; offset += 50) {
    const batch = await embeddingChunks(group.slice(offset, offset + 50))
    await collection.upsert({
      ids: batch.map(chunk => chunk.id),
      documents: batch.map(chunk => chunk.content),
      metadatas: batch.map(chunk => chunk.metadata),
      embeddings: batch.map(chunk => chunk.embedding)
    })
    console.log(`${collectionName}: ${Math.min(offset + 50, group.length)}/${group.length}`)
  }
  const indexed = await collection.get({ where: { source } })
  const staleIds = indexed.ids.filter(id => !expectedIds.has(id))
  if (staleIds.length > 0) await collection.delete({ ids: staleIds })
  if (indexed.ids.length - staleIds.length !== expectedIds.size) {
    throw new Error(`${collectionName} 的 Node.js 入库数量与切分结果不一致`)
  }
}

console.log(`Node.js indexed: ${text.length} text, ${code.length} code`)
