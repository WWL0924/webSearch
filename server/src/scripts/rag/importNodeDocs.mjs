import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const version = 'v24.11.1'
const root = path.resolve('data/docs/nodejs')
const files = ['esm.md', 'modules.md', 'fs.md', 'http.md', 'stream.md', 'test.md', 'timers.md']
const upstream = `https://raw.githubusercontent.com/nodejs/node/${version}`
const retrievedAt = new Date().toISOString().slice(0, 10)

async function fetchOriginal(url) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) })
      if (!response.ok) throw new Error(`${response.status} ${url}`)
      return Buffer.from(await response.arrayBuffer())
    } catch (error) {
      if (attempt === 2) throw error
    }
  }
  throw new Error(`Failed to fetch ${url}`)
}

await mkdir(root, { recursive: true })
const licenseUrl = `${upstream}/LICENSE`
const license = await fetchOriginal(licenseUrl)
if (!license.toString('utf8').includes('Permission is hereby granted, free of charge')) {
  throw new Error('Unexpected Node.js license text')
}
await writeFile(path.join(root, 'LICENSE.nodejs.txt'), license)

const pages = []
for (const file of files) {
  const originalUrl = `${upstream}/doc/api/${file}`
  const bytes = await fetchOriginal(originalUrl)
  if (!bytes.toString('utf8').startsWith('# ')) {
    throw new Error(`Unexpected document format: ${originalUrl}`)
  }
  await writeFile(path.join(root, file), bytes)
  pages.push({
    localPath: file,
    originalUrl,
    sourceUrl: originalUrl,
    language: 'en',
    version,
    revision: version,
    retrievedAt,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    license: 'MIT',
    licenseUrl
  })
}

await writeFile(path.join(root, 'manifest.json'), `${JSON.stringify({ key: 'nodejs', pages }, null, 2)}\n`)
console.log(`Imported ${pages.length} verified Node.js pages at ${version}`)
