import ReactMarkdown from 'react-markdown';
import './style.css'

type SummaryPanelProps = {
  data: string
}

function SummaryPanel({ data }: SummaryPanelProps) {
  return (
    <article className="summary-panel" aria-labelledby="summary-title">
      <div className="summary-head">
        <div>
          <span className="content-eyebrow">SYNTHESIZED ANSWER</span>
          <h2 id="summary-title">AI 总结结果</h2>
        </div>
        <span className="summary-mark" aria-hidden="true">✳</span>
      </div>
      <div className="summary-content"><ReactMarkdown>{data}</ReactMarkdown></div>
    </article>
  )
}

export default SummaryPanel
