import { AIMessage, HumanMessage, ToolMessage } from '@langchain/core/messages'
import { ToolNode } from '@langchain/langgraph/prebuilt'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assertRagSearchAllowed, assertReadDocSectionAllowed } from '../../agent/toolCallLimits'
import { AgentError } from '../../agent/errors'
import { ragTool } from '../../agent/tools/ragsearch.langgraph.tool'
import { readTool } from '../../agent/tools/readdocsection.langgraph.tool'

function toolCallMessage(name: string, args: Record<string, unknown>, id: string) {
  return new AIMessage({
    content: '',
    tool_calls: [{ name, args, id }]
  })
}

test('ragSearch 最多执行两次，并阻止重复关键词', () => {
  const firstCall = toolCallMessage('ragSearch', { keyword: 'Vite plugin' }, 'rag-1')
  const secondCall = toolCallMessage('ragSearch', { keyword: 'Vite plugin hooks' }, 'rag-2')
  const thirdCall = toolCallMessage('ragSearch', { keyword: 'Vite plugin order' }, 'rag-3')

  assert.doesNotThrow(() => assertRagSearchAllowed([firstCall, secondCall], 'rag-2'))
  assert.throws(() => assertRagSearchAllowed([firstCall, secondCall, thirdCall], 'rag-3'), (error: unknown) => {
    assert.ok(error instanceof AgentError)
    assert.equal(error.code, 'TOOL_CALL_LIMIT')
    return true
  })
  assert.throws(() => assertRagSearchAllowed([
    firstCall,
    toolCallMessage('ragSearch', { keyword: '  vite   PLUGIN ' }, 'rag-2')
  ], 'rag-2'), (error: unknown) => error instanceof AgentError && /已查询过/.test(error.message))
})

test('readDocSection 最多执行两次，并阻止重复读取同一章节', () => {
  const firstCall = toolCallMessage('readDocSection', {
    filePath: 'vite/guide/api-plugin.md', section: 'Plugin API'
  }, 'read-1')
  const secondCall = toolCallMessage('readDocSection', {
    filePath: 'vite/guide/api-plugin.md', section: 'Plugin hooks'
  }, 'read-2')
  const thirdCall = toolCallMessage('readDocSection', {
    filePath: 'vite/guide/api-plugin.md', section: 'Plugin order'
  }, 'read-3')

  assert.doesNotThrow(() => assertReadDocSectionAllowed([firstCall, secondCall], 'read-2'))
  assert.throws(() => assertReadDocSectionAllowed([firstCall, secondCall, thirdCall], 'read-3'), (error: unknown) => {
    assert.ok(error instanceof AgentError)
    assert.equal(error.code, 'TOOL_CALL_LIMIT')
    return true
  })
  assert.throws(() => assertReadDocSectionAllowed([
    firstCall,
    toolCallMessage('readDocSection', {
      filePath: 'VITE/guide/api-plugin.md', section: ' plugin   api '
    }, 'read-2')
  ], 'read-2'), (error: unknown) => error instanceof AgentError && /已读取过/.test(error.message))
})

test('不计入其他工具调用', () => {
  const messages = [
    new HumanMessage('test'),
    toolCallMessage('readDocSection', { filePath: 'vite/a.md' }, 'read-1'),
    toolCallMessage('ragSearch', { keyword: 'vite' }, 'rag-1')
  ]

  assert.doesNotThrow(() => assertRagSearchAllowed(messages, 'rag-1'))
})

test('工具节点在达到调用次数上限时不执行新的检索或原文读取', async t => {
  t.mock.method(console, 'error', () => { })
  const ragHistory = [
    toolCallMessage('ragSearch', { keyword: 'vite plugins' }, 'rag-1'),
    new ToolMessage({ name: 'ragSearch', tool_call_id: 'rag-1', content: '{}' }),
    toolCallMessage('ragSearch', { keyword: 'vite plugin hooks' }, 'rag-2'),
    new ToolMessage({ name: 'ragSearch', tool_call_id: 'rag-2', content: '{}' }),
    toolCallMessage('ragSearch', { keyword: 'vite plugin order' }, 'rag-3')
  ]
  const readHistory = [
    toolCallMessage('readDocSection', { filePath: 'vite/guide/plugins.md', section: 'Plugins' }, 'read-1'),
    new ToolMessage({ name: 'readDocSection', tool_call_id: 'read-1', content: '{}' }),
    toolCallMessage('readDocSection', { filePath: 'vite/guide/config.md', section: 'Plugins' }, 'read-2'),
    new ToolMessage({ name: 'readDocSection', tool_call_id: 'read-2', content: '{}' }),
    toolCallMessage('readDocSection', { filePath: 'vite/guide/api-plugin.md', section: 'Hooks' }, 'read-3')
  ]

  const [ragResult, readResult] = await Promise.all([
    new ToolNode([ragTool]).invoke({ messages: ragHistory }),
    new ToolNode([readTool]).invoke({ messages: readHistory })
  ])

  for (const message of [ragResult.messages[0], readResult.messages[0]]) {
    assert.ok(message instanceof ToolMessage)
    assert.equal(message.status, 'error')
    assert.equal(JSON.parse(message.content as string).code, 'TOOL_CALL_LIMIT')
  }
})
