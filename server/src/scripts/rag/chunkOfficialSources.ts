import fs from 'node:fs'
import path from 'node:path'
import readAndChunkDocs from '../../services/rag/readAndChunkDocs.js'

const keys = [
  'vitest', 'playwright', 'mcp', 'langchain-js', 'langgraph-js',
  'typescript-en', 'python', 'java', 'go', 'rust',
  'postgresql', 'docker', 'openapi'
]

const outputDir = path.resolve('data/chunks')
fs.mkdirSync(outputDir, { recursive: true })

for (const key of keys) {
  const rootDir = path.join('data', 'docs', key)
  const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'manifest.json'), 'utf8').replace(/^\uFEFF/, '')) as {
    pages: Array<{ localPath: string, sourceUrl: string, language: string, version: string, revision: string }>
  }
  const chunks = readAndChunkDocs(rootDir)
  const expectedFiles = new Set(manifest.pages.map(page => path.posix.join(key, page.localPath)))
  const actualFiles = new Set(chunks.map(chunk => chunk.metadata.filePath.replace(/\\/g, '/')))
  const missing = [...expectedFiles].filter(file => !actualFiles.has(file))
  const redirects = missing.filter(file => {
    const localPath = file.slice(key.length + 1)
    const content = fs.readFileSync(path.join(rootDir, localPath), 'utf8').replace(/^\uFEFF/, '')
    return /^---\r?\n[\s\S]*?\r?\n---\s*$/.test(content) && /^noindex:\s*true\s*$/m.test(content) && /^url:\s*/m.test(content)
  })
  const unhandled = missing.filter(file => !redirects.includes(file))
  if (unhandled.length) throw new Error(`${key}: no chunks for ${unhandled.join(', ')}`)
  if (chunks.some(chunk => !chunk.content.trim() || !chunk.metadata.sourceUrl || !chunk.metadata.language || !chunk.metadata.version || !chunk.metadata.revision)) {
    throw new Error(`${key}: empty content or missing provenance metadata`)
  }
  const outputPath = path.join(outputDir, `${key}.jsonl`)
  fs.writeFileSync(outputPath, chunks.map(chunk => JSON.stringify(chunk)).join('\n') + '\n', 'utf8')
  console.log(`${key}: ${actualFiles.size}/${expectedFiles.size} pages, ${chunks.length} chunks (${chunks.filter(chunk => chunk.metadata.type === 'code').length} code)${redirects.length ? `, skipped redirects: ${redirects.join(', ')}` : ''}`)
}
