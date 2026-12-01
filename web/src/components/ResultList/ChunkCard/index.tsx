import type { ragResultItemType, ragCodeResultItemType } from '../../../types/search'

interface ChunkCardProps {
  Chunk: ragResultItemType | ragCodeResultItemType,
  index: number
  isCode?: boolean
}

function ChunkCard({ Chunk, index, isCode = false }: ChunkCardProps) {

  return (

    <article className="result-item">
      <div className="result-item-top">
        <span className="result-index">{String(index + 1).padStart(2, '0')}</span>
        <span className="result-kind">{isCode ? 'CODE' : 'DOCUMENT'}</span>
      </div>
      <h3>{isCode
        ? `代码示例 ${index + 1}${'lang' in Chunk && Chunk.lang ? ` · ${Chunk.lang}` : ''}`
        : Chunk.title || `第${index + 1}条`}</h3>
      <dl className="result-meta">
        <div><dt>文档标题</dt><dd>{Chunk.title}</dd></div>
        {'section' in Chunk && <div><dt>章节</dt><dd>{Chunk.section}</dd></div>}
        <div><dt>来源</dt><dd>{Chunk.sourceUrl
          ? <a href={Chunk.sourceUrl} target="_blank" rel="noreferrer">{Chunk.sourceUrl}</a>
          : Chunk.source}</dd></div>
        <div><dt>类型</dt><dd>{isCode ? 'code' : 'text'}</dd></div>
        {Chunk.language && <div><dt>语言</dt><dd>{Chunk.language === 'en' ? '英文原文' : Chunk.language}</dd></div>}
        {Chunk.version && <div><dt>版本</dt><dd>{Chunk.version}</dd></div>}
      </dl>
      <div className="result-excerpt">
        <span>文本</span>
        {isCode
          ? <pre className="code-result"><code>{Chunk.content}</code></pre>
          : <p>{Chunk.content}</p>}
      </div>
    </article>

  )
}

export default ChunkCard
