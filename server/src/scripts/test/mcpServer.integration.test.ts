import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { client as chromaClient, getCollection } from '../../services/rag/chromaClient.js'

test('MCP exposes ragSearch and validates its input', async () => {
  const client = new Client({ name: 'websearch-test', version: '1.0.0' })
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['--import', 'tsx', 'src/mcp/server.ts'],
    cwd: process.cwd()
  })

  try {
    await client.connect(transport)
    const { tools } = await client.listTools()
    const ragSearch = tools.find(tool => tool.name === 'ragSearch')
    assert.ok(ragSearch)
    assert.deepEqual(ragSearch.inputSchema.required, ['keyword'])

    const invalidResult = await client.callTool({
      name: 'ragSearch',
      arguments: { sources: ['react'] }
    })
    assert.equal(invalidResult.isError, true)

  } finally {
    await client.close()
  }
})

test('MCP ragSearch returns indexed documentation', async t => {
  const suffix = randomUUID().replace(/-/g, '')
  const textCollectionName = `mcp-rag-test-${suffix}`
  const codeCollectionName = `mcp-code-test-${suffix}`
  const previousTextCollection = process.env.CHROMA_RAG_COLLECTION
  const previousCodeCollection = process.env.CHROMA_CODE_COLLECTION
  process.env.CHROMA_RAG_COLLECTION = textCollectionName
  process.env.CHROMA_CODE_COLLECTION = codeCollectionName

  t.after(async () => {
    if (previousTextCollection === undefined) delete process.env.CHROMA_RAG_COLLECTION
    else process.env.CHROMA_RAG_COLLECTION = previousTextCollection
    if (previousCodeCollection === undefined) delete process.env.CHROMA_CODE_COLLECTION
    else process.env.CHROMA_CODE_COLLECTION = previousCodeCollection
    await Promise.all([
      chromaClient.deleteCollection({ name: textCollectionName }),
      chromaClient.deleteCollection({ name: codeCollectionName })
    ])
  })

  const collection = await getCollection(textCollectionName)
  await collection.add({
    ids: ['mcp-react-use-state'],
    embeddings: [[1, 0, 0]],
    documents: ['MCP test: React useState stores component state.'],
    metadatas: [{
      source: 'data\\docs\\react',
      filePath: 'react/reference/useState.md',
      title: 'React useState',
      section: 'useState',
      sourceUrl: 'https://react.dev/reference/react/useState',
      chunkIndex: 0,
      type: 'section',
      length: 48,
      parentSectionId: 'mcp-test:react:useState'
    }]
  })

  const client = new Client({ name: 'websearch-test', version: '1.0.0' })
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['--import', 'tsx', '--import', './src/scripts/test/mcpEmbeddingMock.ts', 'src/mcp/server.ts'],
    cwd: process.cwd(),
    env: Object.fromEntries(
      Object.entries(process.env).filter((entry): entry is [string, string] => entry[1] !== undefined)
    )
  })

  try {
    await client.connect(transport)
    const result = await client.callTool({
      name: 'ragSearch',
      arguments: { keyword: 'React useState', sources: ['react'] }
    })
    assert.notEqual(result.isError, true, JSON.stringify(result))
    const contentBlocks = result.content
    assert.ok(Array.isArray(contentBlocks))
    const content = contentBlocks[0]
    assert.equal(content?.type, 'text')
    assert.equal(typeof content?.text, 'string')
    const output = JSON.parse(content.text) as {
      success: boolean
      data: { textChunks: { content: string }[]; textChunkCount: number }
    }
    assert.equal(output.success, true)
    assert.equal(output.data.textChunkCount, 1)
    assert.match(output.data.textChunks[0]?.content ?? '', /MCP test: React useState/)
  } finally {
    await client.close()
  }
})
