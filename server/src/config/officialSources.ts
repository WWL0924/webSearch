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
]

export default officialSources
