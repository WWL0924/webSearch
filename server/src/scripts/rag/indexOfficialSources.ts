import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { embeddingChunks } from '../../services/rag/embedding.js'
import { getCollection } from '../../services/rag/chromaClient.js'
import type { IndexedChunk } from '../../types/rag.js'

const keys = [
  'vitest', 'playwright', 'mcp', 'langchain-js', 'langgraph-js',
  'typescript-en', 'python', 'java', 'go', 'rust',
  'postgresql', 'docker', 'openapi'
]

const requested = process.argv[2]
if (requested && !keys.includes(requested)) throw new Error(`Unknown source: ${requested}`)

for (const key of requested ? [requested] : keys) {
  const rootDir = path.join('data', 'docs', key)
  const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'manifest.json'), 'utf8').replace(/^\uFEFF/, '')) as {
    pages: Array<{ localPath: string, sha256: string, sourceUrl: string, version: string, revision: string }>
  }
  for (const page of manifest.pages) {
    const content = fs.readFileSync(path.join(rootDir, page.localPath))
    const digest = createHash('sha256').update(content).digest('hex')
    if (digest !== page.sha256) throw new Error(`${key}/${page.localPath}: source checksum mismatch`)
  }

  const lines = fs.readFileSync(path.join('data', 'chunks', `${key}.jsonl`), 'utf8').trim().split('\n')
  const chunks = lines.map(line => JSON.parse(line) as IndexedChunk)
  if (new Set(chunks.map(chunk => chunk.id)).size !== chunks.length) throw new Error(`${key}: duplicate chunk ids`)
  const source = path.join('data', 'docs', key)
  const pages = new Map(manifest.pages.map(page => [page.localPath.replace(/\\/g, '/'), page]))
  for (const chunk of chunks) {
    const relativePath = chunk.metadata.filePath.replace(/\\/g, '/').slice(key.length + 1)
    const page = pages.get(relativePath)
    if (!page || chunk.metadata.sourceUrl !== page.sourceUrl || chunk.metadata.version !== page.version || chunk.metadata.revision !== page.revision || chunk.metadata.source.replace(/\\/g, '/') !== source.replace(/\\/g, '/')) {
      throw new Error(`${key}: chunk provenance mismatch at ${chunk.id}`)
    }
  }

  for (const [collectionName, group] of [
    ['knowledge-base', chunks.filter(chunk => chunk.metadata.type !== 'code')],
    ['code-examples', chunks.filter(chunk => chunk.metadata.type === 'code')]
  ] as const) {
    const collection = await getCollection(collectionName)
    const existing = await collection.get({ where: { source }, include: ['documents', 'metadatas'] })
    const existingById = new Map(existing.ids.map((id, index) => [id, { document: existing.documents[index], metadata: existing.metadatas[index] }]))
    const pending = group.filter(chunk => {
      const old = existingById.get(chunk.id)
      if (!old) return true
      if (old.document !== chunk.content || old.metadata?.version !== chunk.metadata.version || old.metadata?.revision !== chunk.metadata.revision) {
        throw new Error(`${key}: existing chunk differs at ${chunk.id}`)
      }
      return false
    })
    for (let offset = 0; offset < pending.length; offset += 50) {
      const batch = await embeddingChunks(pending.slice(offset, offset + 50))
      if (batch.some(chunk => chunk.embedding.length !== 1024)) throw new Error(`${key}: unexpected embedding dimension`)
      await collection.upsert({
        ids: batch.map(chunk => chunk.id),
        documents: batch.map(chunk => chunk.content),
        metadatas: batch.map(chunk => chunk.metadata),
        embeddings: batch.map(chunk => chunk.embedding)
      })
      console.log(`${key}/${collectionName}: ${Math.min(offset + 50, pending.length)}/${pending.length} new`)
    }
    const indexed = await collection.get({ where: { source }, include: ['metadatas'] })
    const expectedIds = new Set(group.map(chunk => chunk.id))
    const staleIds = indexed.ids.filter(id => !expectedIds.has(id))
    if (staleIds.length) await collection.delete({ ids: staleIds })
    if (indexed.ids.length - staleIds.length !== group.length) throw new Error(`${key}/${collectionName}: count mismatch`)
    console.log(`${key}/${collectionName}: verified ${group.length}`)
  }
}
