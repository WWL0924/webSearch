import ChunkCard from './ChunkCard'
import './style.css'
import type { ragResultItemType, ragCodeResultItemType } from '../../types/search'

interface ResultListProps {
  textResults: ragResultItemType[]
  codeResults: ragCodeResultItemType[]
}

function ResultList({ textResults, codeResults }: ResultListProps) {
  return (
    <>
      <div className="result-group">
        <div className="result-group-head"><h2>向量数据库检索结果</h2><span>{textResults.length} 条</span></div>
        {textResults.length === 0
          ? <div className="results-empty">当前知识库没有相关资料</div>
          : <div className="result-grid">{textResults.map((item, index) => (
              <ChunkCard
                Chunk={item}
                index={index}
                key={`${item.sourceUrl}-${index}`}
              />
            ))}</div>}
      </div>
      {codeResults.length > 0 && (
        <div className="result-group code-group">
          <div className="result-group-head"><h2>相关代码示例</h2><span>{codeResults.length} 条</span></div>
          <div className="result-grid">{codeResults.map((item, index) => (
            <ChunkCard
              Chunk={item}
              index={index}
              key={`${item.sourceUrl}-${index}`}
              isCode
            />
          ))}</div>
        </div>
      )}
    </>
  )
}

export default ResultList
