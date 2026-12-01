//分析来源
import officialSources from '../../config/officialSources.js'

function matchesAlias(keyword: string, alias: string) {
  const lowerAlias = alias.toLowerCase()
  if (lowerAlias.endsWith('_')) return keyword.includes(lowerAlias)
  const escaped = lowerAlias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`).test(keyword)
}

async function detectSources(keyword: string): Promise<string[]> {
  const lowerKeyword = keyword.toLowerCase().trim()
  const exactKey = officialSources.find(item => item.key === lowerKeyword)
  if (exactKey) return [exactKey.source]
  const exactAlias = officialSources.find(item => item.aliases.some(alias => alias.toLowerCase() === lowerKeyword))
  if (exactAlias) return [exactAlias.source]
  const explicitNodeModule = /\bnode:(?:fs|http|stream|test|timers)\b/.test(lowerKeyword)

  const sources = officialSources
    .filter(item => !(explicitNodeModule && item.key === 'mdn' && !lowerKeyword.includes('mdn')))
    .filter(item => item.aliases.
      //keyword里包含了代替词就获取相应的source
      some(alias => matchesAlias(lowerKeyword, alias)))
    .map(item => item.source)
  console.log('********命中的source', sources)
  return sources
}

export default detectSources
