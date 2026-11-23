//注册工具
import type { z } from "zod";
import { AgentError } from "../../agent/errors.js";
import { ragSearchInputSchema, ragSearchOutputSchema } from "../../schemas/search.schema.js";
import ragSearch from "../../services/rag/ragSearch.js";

async function mcpRag(input: z.input<typeof ragSearchInputSchema>) {
  const input1 = ragSearchInputSchema.safeParse(input)
  if (input1.success) {
    const res = await ragSearch(input1.data)
    const res1 = ragSearchOutputSchema.safeParse(res)
    if (res1.success) {
      return res1.data
    } else {
      //抛出工具结果校验失败

      throw new AgentError('TOOL_EXECUTION_FAILED', 'ragSearch返回错误', true)
    }
  } else {
    //抛出输入校验失败

    throw new AgentError('INVALID_INPUT', 'ragSearch输入错误', false)
  }
}
export default mcpRag
