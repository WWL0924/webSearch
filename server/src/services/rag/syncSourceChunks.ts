import type { Collection } from 'chromadb'
import type { ChunkWithEmbedding, IndexedChunk } from '../../types/rag.js'

type EmbedChunks = (chunks: IndexedChunk[]) => Promise<ChunkWithEmbedding[]>

function sameMetadata(actual: Record<string, unknown> | null | undefined, expected: IndexedChunk['metadata']) {
  if (!actual) return false
  const keys = Object.keys(expected) as Array<keyof typeof expected>
  return Object.keys(actual).length === keys.length
    && keys.every(key => actual[key] === expected[key])
}

export async function syncSourceChunks(
  source: string,
  chunks: IndexedChunk[],
  collection: Collection,
  embedChunks: EmbedChunks,
) {
  if (chunks.some(chunk => chunk.metadata.source !== source)) {
    throw new Error(`${source}: 片段来源不一致，停止同步`)
  }

  const expectedIds = new Set(chunks.map(chunk => chunk.id))
  if (expectedIds.size !== chunks.length) throw new Error(`${source}: 存在重复片段 ID`)

  const existing = await collection.get({ where: { source }, include: ['documents', 'metadatas'] })
  const existingById = new Map(existing.ids.map((id, index) => [
    id,
    { document: existing.documents[index], metadata: existing.metadatas[index] },
  ]))
  const pending = chunks.filter(chunk => {
    const old = existingById.get(chunk.id)
    return !old || old.document !== chunk.content || !sameMetadata(old.metadata, chunk.metadata)
  })

  for (let offset = 0; offset < pending.length; offset += 50) {
    const inputs = pending.slice(offset, offset + 50)
    const batch = await embedChunks(inputs)
    if (batch.length !== inputs.length || batch.some((chunk, index) => chunk.id !== inputs[index]?.id)) {
      throw new Error(`${source}: 向量结果与片段不匹配，停止同步`)
    }
    await collection.upsert({
      ids: batch.map(chunk => chunk.id),
      documents: batch.map(chunk => chunk.content),
      metadatas: batch.map(chunk => chunk.metadata),
      embeddings: batch.map(chunk => chunk.embedding),
    })
  }

  const staleIds = existing.ids.filter(id => !expectedIds.has(id))
  for (let offset = 0; offset < staleIds.length; offset += 500) {
    await collection.delete({ ids: staleIds.slice(offset, offset + 500) })
  }

  const indexed = await collection.get({ where: { source } })
  if (indexed.ids.length !== expectedIds.size || indexed.ids.some(id => !expectedIds.has(id))) {
    throw new Error(`${source}: 同步后片段数量或 ID 不一致`)
  }

  return { total: chunks.length, updated: pending.length, removed: staleIds.length }
}
