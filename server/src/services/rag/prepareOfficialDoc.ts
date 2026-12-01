import path from 'node:path'
import { load } from 'cheerio'

function prepareRst(content: string) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const result: string[] = []
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? ''
    const next = lines[index + 1] ?? ''
    if (/^\.{2} _[^:]+:$/.test(line)) continue
    if (/^[=\-*~^"`:+#]{3,}$/.test(line.trim()) && lines[index + 2]?.trim() === line.trim()) continue
    if (line.trim() && /^[=\-*~^"`:+#]{3,}$/.test(next.trim()) && next.trim().length >= line.trim().length) {
      result.push(`## ${line.trim()}`)
      index += 1
      continue
    }
    if (/^\.{2} (?:index|highlight|default-role|module|currentmodule)::/.test(line)) continue
    if (/^\s*:(?:synopsis|platform):/.test(line)) continue
    if (/^[=\-*~^"`:+#]{3,}$/.test(line.trim())) continue
    const directive = line.match(/^\s*\.\. (?:code-block|code|sourcecode|doctest)::\s*(\w*)/)
    const literal = directive || (line.trim() === '::' && !/^\s*\.\./.test(line)) || (/[^:]::$/.test(line) && !/^\s*\.\./.test(line))
    if (literal) {
      let start = index + 1
      while (start < lines.length && !lines[start]?.trim()) start += 1
      const first = lines[start] ?? ''
      const indent = first.match(/^[ \t]+/)?.[0].length ?? 0
      if (indent > 0) {
        if (!directive && line.trim() !== '::') result.push(line.slice(0, -1))
        const code: string[] = []
        let end = start
        for (; end < lines.length; end += 1) {
          const current = lines[end] ?? ''
          if (current.trim() && (current.match(/^[ \t]+/)?.[0].length ?? 0) < indent) break
          code.push(current.slice(Math.min(indent, current.length)))
        }
        while (!code.at(-1)?.trim()) code.pop()
        result.push(`\n\`\`\`${directive?.[1] || 'python'}\n${code.join('\n')}\n\`\`\`\n`)
        index = end - 1
        continue
      }
    }
    result.push(line)
  }
  return result.join('\n').replace(/\n{3,}/g, '\n\n')
}

function prepareJava(content: string) {
  const comment = content.match(/\/\*\*([\s\S]*?)\*\//)?.[1]
  if (!comment) return ''
  const packageName = content.match(/\bpackage\s+([\w.]+)\s*;/)?.[1] ?? 'Java package'
  const text = comment.replace(/^\s*\* ?/gm, '').replace(/\{@(?:link|linkplain|code|literal|index|jls)\s+([^}]+)\}/g, '$1')
  const $ = load(text)
  $('p, h2, h3, li').each((_, element) => { $(element).before('\n\n') })
  return `# ${packageName}\n\n${$.root().text().replace(/\n{3,}/g, '\n\n').trim()}`
}

function prepareSgml(content: string) {
  const $ = load(content, { xml: { xmlMode: true, decodeEntities: true } })
  $('indexterm, xref, link, anchor, footnote').remove()
  $('chapter, sect1, sect2, sect3, sect4, sect5').each((_, element) => {
    const title = $(element).children('title').first()
    if (title.length) title.replaceWith(`\n\n## ${title.text().trim()}\n\n`)
  })
  $('programlisting, screen, synopsis').each((_, element) => {
    const code = $(element).text().trim()
    $(element).replaceWith(`\n\n\`\`\`${element.tagName === 'programlisting' ? 'sql' : 'text'}\n${code}\n\`\`\`\n\n`)
  })
  $('para, listitem, title, note, warning').each((_, element) => { $(element).before('\n\n') })
  return $.root().text().replace(/^[ \t]+/gm, '').replace(/\n{3,}/g, '\n\n').trim()
}

function prepareJsMdx(content: string) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const result: string[] = []
  let pythonDepth = 0
  let fence = false
  let pythonFence = false
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      if (!fence) {
        fence = true
        pythonFence = /^\s*```python\b/.test(line)
        if (pythonDepth || pythonFence) continue
        result.push(line)
        continue
      }
      fence = false
      const skip = pythonDepth > 0 || pythonFence
      pythonFence = false
      if (skip) continue
      result.push(line)
      continue
    }
    if (pythonFence) continue
    if (!fence && /^\s*:::python\s*$/.test(line)) {
      pythonDepth += 1
      continue
    }
    if (!fence && /^\s*:::\s*$/.test(line) && pythonDepth > 0) {
      pythonDepth -= 1
      continue
    }
    if (pythonDepth > 0) continue
    if (!fence && /^\s*:::js\s*$/.test(line)) continue
    if (!fence && /^\s*:::\s*$/.test(line)) continue
    if (!fence && /^\s*import\s+/.test(line)) continue
    if (!fence && /^\s*<[A-Z][\w.]*\s*\/>\s*$/.test(line)) continue
    result.push(line)
  }
  return result.join('\n')
}

export function prepareOfficialDoc(content: string, filePath: string, source: string) {
  const extension = path.extname(filePath).toLowerCase()
  if (extension === '.rst') return prepareRst(content)
  if (extension === '.java') return prepareJava(content)
  if (extension === '.sgml') return prepareSgml(content)
  if (extension === '.mdx' && /(?:langchain-js|langgraph-js)/.test(source)) return prepareJsMdx(content)
  return content
}
