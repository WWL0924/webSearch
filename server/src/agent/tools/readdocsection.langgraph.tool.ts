import { tool, type ToolRuntime } from '@langchain/core/tools'
import readDocSection from '../../services/rag/readDocSection'
import { agentReadDocSectionInputSchema, readDocSectionOutputSchema, type readDocSectionOutputType } from '../../schemas/read.schema'
import { createToolErrorMessage } from '../toolErrors'
import type { AgentState } from '../state'
import { assertReadDocSectionAllowed } from '../toolCallLimits'
// ragSearch 和 ragSearchInputSchema 使用现有导入
export const readTool = tool(
  async (input, runtime: ToolRuntime<typeof AgentState.State>) => {
    try {
      assertReadDocSectionAllowed(runtime.state.messages, runtime.toolCallId)
      return await readDocSection(input)
    } catch (error) {
      console.error('readDocSection 工具执行失败', error)
      if (runtime.signal?.aborted) throw error //原样抛出
      return createToolErrorMessage(error, 'readDocSection', runtime.toolCallId)
    }
  },
  {
    name: 'readDocSection',
    description:
      // 用途：先说场景，把工具定位成「补全」而不是「找资料」
      '只读取指定文档的章节，用于在 ragSearch 已给出片段后补全上下文。filePath 是相对于文档根目录的路径，例如 vite/guide/why.md；section 必填，必须是检索结果中实际存在的章节标题。'
      // 触发条件：上一版只写限制不写理由，导致模型干脆一次不用
      // 这里给三个可自检的信号，把「什么时候该读」说清楚
      + '出现以下任一情况时应当调用：片段内容被截断或明显不完整；片段里的表述需要对照上下文才能确认；'
      + '用户要的是某个功能的完整说明，而片段只覆盖其中一部分。'
      // 边界 1：路径来源，禁止试错
      + '调用前必须已有 ragSearch 结果：filePath 和 section 要来自检索片段，不能凭空猜测，也不要靠逐个试路径来找文档。'
      // 边界 2：section 优先，避免整篇拉取浪费上下文
      + '必须提供 section，只读需要的章节；若检索结果没有可用的章节标题，请根据现有片段回答，不要读取整篇文档。'
      // 边界 3：防过度钻取，但把停止条件交给「能否回答」而不是固定次数
      + '同一文件不重复读取同一个 section；当片段加已读章节足以回答问题、或已有材料相互印证时，直接给出答案，不要再调用工具。'
      + '如果现有 ragSearch 片段已经能回答用户问题，不要调用本工具。'
      + '每个任务最多读取原文 2 次，不得重复读取同一 filePath 和 section。'
      + '返回结果中的 truncated 为 true 表示章节内容被截断；仅当缺失内容会影响回答时，才根据已有文档标题读取更具体的子章节，不要重读整章。',
    schema: agentReadDocSectionInputSchema
  }
)
