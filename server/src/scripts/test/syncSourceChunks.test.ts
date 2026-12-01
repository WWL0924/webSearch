import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Collection } from 'chromadb'
import type { IndexedChunk } from '../../types/rag.js'
import { syncSourceChunks } from '../../services/rag/syncSourceChunks.js'

const source = 'data\\docs\\react'
const otherSource = 'data\\docs\\vite'

function makeChunk(id: string, content: string, owner = source): IndexedChunk {
  return {
    id,
    chunksIndex: 0,
    content,
    metadata: {
      source: owner,
      filePath: `${owner}\\hooks.md`,
      title: 'Hooks',
      section: 'useState',
      sourceUrl: 'https://react.dev/reference/react/useState',
      chunkIndex: 0,
      type: 'section',
      length: content.length,
      parentSectionId: `${owner}:hooks:0`,
    },
  }
}

function makeCollection(initial: IndexedChunk[]) {
  const records = new Map(initial.map(chunk => [chunk.id, chunk]))
  const collection = {
    get: async ({ where }: { where: { source: string } }) => {
      const found = [...records.values()].filter(chunk => chunk.metadata.source === where.source)
      return {
        ids: found.map(chunk => chunk.id),
        documents: found.map(chunk => chunk.content),
        metadatas: found.map(chunk => chunk.metadata),
      }
    },
    upsert: async ({ ids, documents, metadatas }: {
      ids: string[]
      documents: string[]
      metadatas: IndexedChunk['metadata'][]
    }) => {
      ids.forEach((id, index) => records.set(id, {
        id,
        content: documents[index]!,
        metadata: metadatas[index]!,
        chunksIndex: 0,
      }))
    },
    delete: async ({ ids }: { ids: string[] }) => {
      ids.forEach(id => records.delete(id))
    },
  }
  return { records, collection: collection as unknown as Collection }
}

test('重复同步只更新变化片段，并且只清理当前来源的过期片段', async () => {
  const unchanged = makeChunk('react-unchanged', '内容一')
  const changed = makeChunk('react-changed', '新内容')
  const added = makeChunk('react-added', '新增内容')
  const stale = makeChunk('react-stale', '过期内容')
  const other = makeChunk('vite-unchanged', 'Vite 内容', otherSource)
  const { records, collection } = makeCollection([
    unchanged,
    makeChunk(changed.id, '旧内容'),
    stale,
    other,
  ])
  const embeddedIds: string[] = []
  const embed = async (chunks: IndexedChunk[]) => {
    embeddedIds.push(...chunks.map(chunk => chunk.id))
    return chunks.map(chunk => ({ ...chunk, embedding: [0.1] }))
  }

  const result = await syncSourceChunks(source, [unchanged, changed, added], collection, embed)
  assert.deepEqual(result, { total: 3, updated: 2, removed: 1 })
  assert.deepEqual(embeddedIds, [changed.id, added.id])
  assert.equal(records.has(stale.id), false)
  assert.deepEqual(records.get(other.id), other)
  assert.equal(records.get(changed.id)?.content, changed.content)

  const second = await syncSourceChunks(source, [unchanged, changed, added], collection, embed)
  assert.deepEqual(second, { total: 3, updated: 0, removed: 0 })
  assert.deepEqual(embeddedIds, [changed.id, added.id])
})

test('向量生成失败时保留已有片段', async () => {
  const stale = makeChunk('react-stale', '已有内容')
  const { records, collection } = makeCollection([stale])
  await assert.rejects(
    syncSourceChunks(source, [makeChunk('react-new', '新内容')], collection, async () => {
      throw new Error('Embedding 失败')
    }),
    /Embedding 失败/,
  )
  assert.deepEqual(records.get(stale.id), stale)
})
