import { AIMessage, type BaseMessage } from '@langchain/core/messages'
import { AgentError } from './errors'

type ToolCallLimitOptions = {
  toolName: string
  toolCallId: string
  maxCalls: number
  getCallKey: (args: Record<string, unknown>) => string | null
  limitMessage: string
  duplicateMessage: string
}

//去掉收尾空格合并连续空格并转小写
function normalizeKeyPart(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLowerCase()
}

function assertToolCallAllowed(messages: BaseMessage[], options: ToolCallLimitOptions) {
  const calls = messages.flatMap(message =>
    message instanceof AIMessage
      ? (message.tool_calls ?? []).map(call => ({
        name: call.name,
        id: call.id,
        args: call.args as Record<string, unknown>
      }))
      : []
  )

  //找掉当前那一条的索引
  const currentIndex = calls.findIndex(call => call.id === options.toolCallId)

  if (currentIndex < 0) {
    throw new AgentError('TOOL_CALL_LIMIT', '无法确认当前工具调用状态，请停止继续调用工具并基于已有资料回答。', false)
  }

  //工具调用次数
  const previousCalls = calls
    .slice(0, currentIndex)
    .filter(call => call.name === options.toolName)

  //超过工具调用次数
  if (previousCalls.length >= options.maxCalls) {
    throw new AgentError('TOOL_CALL_LIMIT', options.limitMessage, false)
  }

  const currentCall = calls[currentIndex]
  if (!currentCall) {
    return
  }
  const currentKey = options.getCallKey(currentCall.args)
  if (currentKey === null) {
    return
  }

  //
  const isDuplicate = previousCalls.some(call => options.getCallKey(call.args) === currentKey)
  //
  if (isDuplicate) {
    throw new AgentError('TOOL_CALL_LIMIT', options.duplicateMessage, false)
  }
}

//keyword处理 判断重复关键词
function normalizeSearchKey(args: Record<string, unknown>) {
  return typeof args.keyword === 'string' ? normalizeKeyPart(args.keyword) : null
}


function normalizeReadKey(args: Record<string, unknown>) {
  if (typeof args.filePath !== 'string') {
    return null
  }
  const section = typeof args.section === 'string' ? normalizeKeyPart(args.section) : ''
  //拼成标识
  return `${normalizeKeyPart(args.filePath)}::${section}`
}

function assertRagSearchAllowed(messages: BaseMessage[], toolCallId: string) {
  assertToolCallAllowed(messages, {
    toolName: 'ragSearch',
    toolCallId,
    maxCalls: 2,
    getCallKey: normalizeSearchKey,
    limitMessage: '本次任务的知识库检索次数已达上限，请停止检索并根据已获得的资料回答；如资料不足，请说明缺少的信息。',
    duplicateMessage: '该检索关键词已查询过，请使用已有结果回答，不要重复检索。'
  })
}

function assertReadDocSectionAllowed(messages: BaseMessage[], toolCallId: string) {
  assertToolCallAllowed(messages, {
    toolName: 'readDocSection',
    toolCallId,
    maxCalls: 2,
    getCallKey: normalizeReadKey,
    limitMessage: '本次任务的原文读取次数已达上限，请停止读取并根据已获得的资料回答；如资料不足，请说明缺少的信息。',
    duplicateMessage: '该文档章节已读取过，请使用已有内容回答，不要重复读取。'
  })
}

export { assertRagSearchAllowed, assertReadDocSectionAllowed }
