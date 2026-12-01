//来源配置文件

type officialSourcesType = {
  key: string,
  name: string,
  aliases: string[],
  source: string,
  baseUrl: string,
  urlPrefix: string
}

const officialSources: officialSourcesType[] = [
  {
    key: 'react',
    name: 'React',
    aliases: ['react',
      'usestate',
      'useeffect',
      'usereducer',
      'usecontext',
      'useref',
      'usememo',
      'usecallback',
      'suspense',
      'strictmode',
      'jsx',],
    source: 'data\\docs\\react',
    baseUrl: 'https://react.dev',
    urlPrefix: '/reference'
  },
  {
    key: 'vite', //内部标识
    name: 'Vite',
    aliases: ['vite',
      'vite.config',
      'defineConfig',
      'HMR',
      'import.meta.env',
      'VITE_',
      'optimizeDeps',
      'create-vite',], //识别该来源的别名
    source: 'data\\docs\\vite', //路径
    baseUrl: 'https://vite.dev',
    urlPrefix: ''
  },
  {
    // MDN 中文内容由社区翻译，经 MDN 官方仓库发布并提供 /zh-CN 页面
    key: 'mdn',
    name: 'MDN Web 文档',
    aliases: ['mdn',
      'javascript',
      'html',
      'css',
      'http',
      'fetch',
      'cors',
      'web api',],
    source: 'data\\docs\\mdn',
    baseUrl: 'https://developer.mozilla.org',
    urlPrefix: '/zh-CN/docs'
  },
  {
    // OpenAI Agents SDK 官方仓库内的中文文档
    key: 'openai-agents-python',
    name: 'OpenAI Agents SDK（Python）',
    aliases: ['openai-agents-python',
      'agents-python',],
    source: 'data\\docs\\openai-agents-python',
    baseUrl: 'https://openai.github.io/openai-agents-python',
    urlPrefix: '/zh'
  },
  {
    // OpenAI Agents SDK 官方仓库内的中文文档
    key: 'openai-agents-js',
    name: 'OpenAI Agents SDK（JavaScript）',
    aliases: ['openai-agents-js',
      'agents-js',],
    source: 'data\\docs\\openai-agents-js',
    baseUrl: 'https://openai.github.io/openai-agents-js',
    urlPrefix: '/zh'
  },
  {
    // FastAPI 官方仓库内的中文文档
    key: 'fastapi',
    name: 'FastAPI 中文文档',
    aliases: ['fastapi',
      'pydantic',
      'uvicorn',
      'starlette',],
    source: 'data\\docs\\fastapi',
    baseUrl: 'https://fastapi.tiangolo.com',
    urlPrefix: '/zh'
  },
  {
    // Kubernetes 官网官方仓库内的简体中文文档
    key: 'k8s',
    name: 'Kubernetes 中文文档',
    aliases: ['kubernetes',
      'k8s',
      'kubectl',
      'kustomize',],
    source: 'data\\docs\\k8s',
    baseUrl: 'https://kubernetes.io',
    urlPrefix: '/zh-cn/docs/concepts'
  },
  {
    // TypeScript 官方中文内容由微软官方本地化仓库（TypeScript-Website-Localizations）发布
    key: 'typescript',
    name: 'TypeScript 中文文档',
    aliases: ['typescript',
      'tsconfig',
      'tsc',
      'tsx',
      'ts-node',], //识别该来源的别名
    source: 'data\\docs\\typescript',
    baseUrl: 'https://www.typescriptlang.org',
    urlPrefix: '/zh'
  },
  {
    key: 'nodejs',
    name: 'Node.js 官方英文文档',
    aliases: ['node.js', 'nodejs', 'commonjs', 'event loop', 'esm',
      'node:fs', 'node:http', 'node:stream', 'node:test', 'node:timers'],
    source: 'data\\docs\\nodejs',
    baseUrl: 'https://raw.githubusercontent.com/nodejs/node/v24.11.1/doc/api',
    urlPrefix: ''
  },
  { key: 'vitest', name: 'Vitest 官方英文文档', aliases: ['vitest', 'vi.mock', 'vi.fn'], source: 'data\\docs\\vitest', baseUrl: '', urlPrefix: '' },
  { key: 'playwright', name: 'Playwright 官方英文文档', aliases: ['playwright', 'page.locator', 'getbyrole'], source: 'data\\docs\\playwright', baseUrl: '', urlPrefix: '' },
  { key: 'mcp', name: 'MCP 官方英文规范', aliases: ['mcp', 'model context protocol', 'streamable http'], source: 'data\\docs\\mcp', baseUrl: '', urlPrefix: '' },
  { key: 'langchain-js', name: 'LangChain JS 官方英文文档', aliases: ['langchain', 'langchainjs'], source: 'data\\docs\\langchain-js', baseUrl: '', urlPrefix: '' },
  { key: 'langgraph-js', name: 'LangGraph JS 官方英文文档', aliases: ['langgraph'], source: 'data\\docs\\langgraph-js', baseUrl: '', urlPrefix: '' },
  { key: 'typescript-en', name: 'TypeScript 官方英文补充', aliases: ['typescript-en', 'narrowing', 'handbook modules'], source: 'data\\docs\\typescript-en', baseUrl: '', urlPrefix: '' },
  { key: 'python', name: 'Python 官方英文文档', aliases: ['python', 'asyncio', 'cpython'], source: 'data\\docs\\python', baseUrl: '', urlPrefix: '' },
  { key: 'java', name: 'OpenJDK 官方英文文档', aliases: ['openjdk', 'jdk', 'java.util', 'java.lang'], source: 'data\\docs\\java', baseUrl: '', urlPrefix: '' },
  { key: 'go', name: 'Go 官方英文文档', aliases: ['golang', 'go module', 'go.mod'], source: 'data\\docs\\go', baseUrl: '', urlPrefix: '' },
  { key: 'rust', name: 'Rust 官方英文文档', aliases: ['rust', 'cargo', 'ownership', 'borrow checker'], source: 'data\\docs\\rust', baseUrl: '', urlPrefix: '' },
  { key: 'postgresql', name: 'PostgreSQL 官方英文文档', aliases: ['postgresql', 'postgres', 'psql', 'mvcc'], source: 'data\\docs\\postgresql', baseUrl: '', urlPrefix: '' },
  { key: 'docker', name: 'Docker 官方英文文档', aliases: ['docker', 'dockerfile', 'compose'], source: 'data\\docs\\docker', baseUrl: '', urlPrefix: '' },
  { key: 'openapi', name: 'OpenAPI 官方英文规范', aliases: ['openapi', 'oas 3.1', 'swagger'], source: 'data\\docs\\openapi', baseUrl: '', urlPrefix: '' },
]

export default officialSources
