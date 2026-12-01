# WebSearch

WebSearch 是一个面向开发者的官方文档知识检索工作台。输入技术问题并选择文档来源后，Agent 会从本地官方文档知识库检索相关片段、读取原文并生成带来源依据的回答；需要留档时，还可以生成 Markdown 报告和思维导图。

![WebSearch 首页：搜索框、文档来源选择与 Agent 执行面板](doc/images/首页截图.png)

## 功能

- 从 React、Vite、MDN、TypeScript、Node.js、FastAPI、Kubernetes、OpenAI Agents SDK 等文档来源中检索。实际来源列表由服务端配置和知识库内容决定。
- 展示 Agent 执行阶段、检索到的文档片段与相关代码示例。
- 生成 AI 总结；可选择导出 Markdown 报告，并按需生成思维导图。
- 将 LangGraph Agent 作为 MCP 服务运行，提供文档检索、原文读取和报告生成工具。

## 技术栈

| 模块 | 技术 |
| --- | --- |
| 前端 | React、TypeScript、Vite、Ant Design |
| 后端 | Node.js、Express、TypeScript |
| Agent 编排 | LangGraph.js、LangChain |
| 文档检索 | ChromaDB 向量数据库、DashScope Embedding |
| 模型服务 | DashScope 兼容 OpenAI API 的模型接口 |

## 环境要求

- Node.js 24 或兼容的现代 Node.js 版本
- npm
- Docker（用于运行本地 ChromaDB）
- 可用的阿里云 DashScope API Key

## 快速开始

### 1. 配置 API Key

在 `server/.env` 中设置：

```dotenv
DASHSCOPE_API_KEY=你的_DASHSCOPE_API_KEY
```

服务端启动时会校验该变量。请勿将 `.env` 或真实密钥提交到版本库。

### 2. 启动 ChromaDB

在仓库根目录运行：

```bash
docker run -d --name websearch-chroma -p 8000:8000 chromadb/chroma
```

服务端默认连接 `localhost:8000`。若已有同名容器，可用 `docker start websearch-chroma` 启动。

### 3. 安装依赖

分别在两个目录安装依赖：

```bash
cd server
npm install

cd ../web
npm install
```

### 4. 准备文档向量索引

仓库包含已收录的文档和切片数据，但新建 Chroma 实例时仍需将向量写入数据库。先建立基础来源索引，再建立补充来源索引：

```bash
cd server
npm run indexDocs
npm run index:official-sources
```

索引过程会调用 DashScope Embedding API。`npm run indexDocs` 按基础文档来源同步 `knowledge-base` 与 `code-examples`：跳过未变化的片段，只为新增或变化的片段生成向量，并清理这些来源中已不存在的旧片段。它不会清空集合或删除其他来源的数据，因此可以重复运行。`npm run index:official-sources` 会校验并增量写入补充来源。

### 5. 启动前后端

分别在两个终端运行：

```bash
cd server
npm run dev
```

```bash
cd web
npm run dev
```

打开 Vite 输出的本地地址（通常为 <http://localhost:5173>）。开发服务器将 `/api` 请求代理到 `http://localhost:3000`。

## 使用方式

1. 打开前端页面，在搜索框输入具体的技术问题，例如“Vite 开发服务器如何处理依赖预构建？”。
2. 在“检索来源”中选择 `Vite`。可以同时选择多个来源；留空时由后端根据问题识别来源。
3. 点击“搜索”。右侧“Agent 执行流程”会显示工具调用和任务状态；左侧“AI 总结结果”显示回答，下方“来源与证据”列出命中的文档片段和代码示例。阅读回答时可以对照片段及原文链接核查依据。
4. 需要保存结果时，**在搜索前**勾选“生成 Markdown 报告”。随后可选择“生成思维导图”“不生成”或“自动判断”。报告生成成功后，在执行流程中点击“下载 Markdown”；若生成了思维导图，还可点击“查看思维导图”。

如果检索失败，先查看执行流程中的错误信息；出现“重试上次请求”按钮时可以直接重试。

## 项目结构

```text
web/       React 前端与 Vite 配置
server/    Express API、Agent、RAG 服务和文档数据
shared/    前后端共享类型
doc/       需求、搭建记录与人工验证资料
```

报告默认写入 `server/data/reports/`。前端通过报告下载接口获取 Markdown 文件，并可打开生成的思维导图页面。

## 常用命令

```bash
# 前端（在 web/ 目录）
npm run build
npm run lint

# 后端（在 server/ 目录）
npm run check
npm run test:integration
npm run mcp
```

`npm run mcp` 通过标准输入输出启动 MCP 服务，适合由 MCP 客户端配置启动；不要把它当作 HTTP 服务运行。

## MCP 客户端配置示例

MCP 服务脚本定义在 `server/package.json` 的 `mcp` 命令中。客户端应从 `server/` 目录启动 `npm run mcp`，并在该进程环境中提供 `DASHSCOPE_API_KEY`。MCP 工具复用后端的 ChromaDB 和文档数据。

## 配置与排查

- API Key 缺失或无效：检查 `server/.env` 中的 `DASHSCOPE_API_KEY` 及对应模型权限。
- ChromaDB 连接失败：检查容器状态和 `localhost:8000` 端口。
- 检索结果为空：检查对应来源的数据是否已经导入向量集合，并确认请求选择了正确来源。
- Vite API 请求失败：确认后端监听 `3000` 端口；开发代理配置位于 `web/vite.config.ts`。

## 相关文档

- [项目需求](doc/需求.md)
- [搭建步骤与验证计划](doc/搭建步骤.md)
- [官方中文文档核实表](doc/官方中文文档核实表.md)
