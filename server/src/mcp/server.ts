
//创建mcpserver

import type { z } from "zod"
import { ragSearchInputSchema } from "../schemas/search.schema.js"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

//stdio 的 stdout 留给 MCP 消息，检索链路的日志写入 stderr
console.log = (...args) => console.error(...args)
console.info = (...args) => console.error(...args)
console.debug = (...args) => console.error(...args)
process.env.DOTENV_CONFIG_QUIET = 'true'


//mcp服务端对象
const server = new McpServer({
  name: "websearch",
  version: "1.0.0",
});


//注册ragsearch工具
//registerTool的参数是 姓名 {描述 输入校验},逻辑函数
server.registerTool(
  'ragSearch',
  {
    description: '在本地知识库中搜索相关文档片段',
    inputSchema: ragSearchInputSchema.shape,
  },
  async (args: z.input<typeof ragSearchInputSchema>) => {
    const { default: mcpRag } = await import("./tools/ragSearch.js")
    const result = await mcpRag(args)
    //工具标准输出
    return {
      content: [{ type: 'text', text: JSON.stringify(result) }],
    }
  }
)

//mcp接到stdio通信上
async function main() {
  //创建通信通道
  const transport = new StdioServerTransport();
  //client和server使用这个通道通信
  await server.connect(transport);
}

main().catch(error => {
  console.error("MCP server 启动失败", error);
  process.exitCode = 1;
});
