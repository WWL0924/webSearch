import { ToolMessage } from '@langchain/core/messages'
import type { AgentStreamEvent } from '../../../shared/types/agent'
import { AgentError } from './errors'

const llmRetryDecisionCodes = new Set([
  'LLM_INVALID_RESPONSE',
  'DOCUMENT_NOT_FOUND',
  'DOCUMENT_SECTION_NOT_FOUND',
])

function isLlmRetryDecisionError(message: unknown) {
  if (
    typeof message !== 'object' || message === null ||
    !('status' in message) || message.status !== 'error' ||
    !('content' in message) || typeof message.content !== 'string'
  ) return false

  try {
    const details: unknown = JSON.parse(message.content)
    return typeof details === 'object' && details !== null &&
      'code' in details && typeof details.code === 'string' &&
      'llmRetryDecision' in details && details.llmRetryDecision === true &&
      llmRetryDecisionCodes.has(details.code)
  } catch {
    return false
  }
}

export function getToolRetryDecision(messages: unknown[]) {
  let lastToolCallIndex = -1
  //模型请求调用工具
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]
    if (
      typeof message === 'object' && message !== null &&
      'tool_calls' in message && Array.isArray(message.tool_calls) && message.tool_calls.length > 0
    ) {
      lastToolCallIndex = index //最新的工具调用
      break
    }
  }

  //none:没有模型调用?
  if (lastToolCallIndex < 0) return 'none' as const

  const toolMessages = messages.slice(lastToolCallIndex + 1)//取最新的工具调用

  //工具执行返回的错误信息
  const errors = toolMessages.filter(message =>
    typeof message === 'object' && message !== null &&
    'status' in message && message.status === 'error' &&
    'content' in message && typeof message.content === 'string'
  )

  //没有出现错误 none
  if (errors.length === 0) return 'none' as const

  const eligibleErrors = errors.filter(isLlmRetryDecisionError) //白名单返回true

  //长度不同说明这批错误里至少有一个不在白名单中，所以统一返回 fixed，不允许模型继续调用工具
  if (eligibleErrors.length !== errors.length) return 'fixed' as const

  const previousEligibleFailures = messages.filter(isLlmRetryDecisionError).length

  //整段消息历史中符合白名单的错误
  return previousEligibleFailures <= 1 ? 'llm' as const : 'fixed' as const
  //这里的权限是 none没有待处理的工具错误 llm允许模型判断是否再调用 fixed按规则停止工具调用解释错误
}


//错误整理成统一的toolMessage
export function createToolErrorMessage(error: unknown, toolName: string, toolCallId: string) {
  //保留已分类的错误,普通异常使用工具执行失败兜底
  const agentError = error instanceof AgentError
    ? error
    : new AgentError('TOOL_EXECUTION_FAILED', `${toolName} 工具执行失败`, false, error)

  //只传递可展示的错误信息,cause保留在后端日志中
  return new ToolMessage({
    name: toolName,
    tool_call_id: toolCallId,
    status: 'error',
    content: JSON.stringify({
      code: agentError.code,
      message: agentError.message,
      retryable: agentError.retryable,
      llmRetryDecision: llmRetryDecisionCodes.has(agentError.code),
    }),
  })
}


//进入工具函数之前就被捕获,错误存在toolMessage.content
export function toToolErrorEvent(message: ToolMessage): AgentStreamEvent {
  //整理成可以传给前端的类型?
  const event: AgentStreamEvent = {
    type: 'tool_error',
    toolCall: message.name ? [message.name] : [],
    content: typeof message.content === 'string' ? message.content : '工具执行失败',
    code: 'TOOL_EXECUTION_FAILED',
    retryable: false,
  }

  if (typeof message.content !== 'string') return event

  try {
    //再次转换为对象
    const details: unknown = JSON.parse(message.content)
    if (
      typeof details === 'object' && details !== null &&
      'code' in details && typeof details.code === 'string' &&
      'message' in details && typeof details.message === 'string' &&
      'retryable' in details && typeof details.retryable === 'boolean'
    ) {
      event.code = details.code
      event.content = details.message
      event.retryable = details.retryable
    }
  } catch {
    //普通文本错误直接使用兜底事件
  }

  return event
}
