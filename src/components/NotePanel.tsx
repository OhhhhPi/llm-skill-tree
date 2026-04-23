import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkWikiLink from 'remark-wiki-link'
import type { Note } from '../core/types'

interface Props {
  note: Note | null
  knownIds: Set<string>
  onNavigate: (id: string) => void
}

export function NotePanel({ note, knownIds, onNavigate }: Props) {
  if (!note) {
    return (
      <aside className="note-panel empty">
        <p>点击图谱中的节点查看知识点内容</p>
      </aside>
    )
  }

  const fm = note.frontmatter
  const difficulty = fm.difficulty ?? 1
  const stars = '★'.repeat(difficulty) + '☆'.repeat(Math.max(0, 5 - difficulty))

  return (
    <aside className="note-panel">
      <header>
        <h2>{note.title}</h2>
        <div className="meta">
          <span className="difficulty" title={`难度 ${difficulty}/5`}>{stars}</span>
          {fm.category && <span className="tag">{fm.category}</span>}
          {fm.status && <span className={`status ${fm.status}`}>{fm.status}</span>}
        </div>
      </header>
      <div className="body">
        <ReactMarkdown
          remarkPlugins={[
            remarkGfm,
            [
              remarkWikiLink,
              {
                hrefTemplate: (permalink: string) => `#${encodeURIComponent(permalink)}`,
                pageResolver: (name: string) => [name],
                aliasDivider: '|'
              }
            ]
          ]}
          components={{
            a: ({ href, children, ...rest }) => {
              if (href?.startsWith('#')) {
                const target = decodeURIComponent(href.slice(1))
                const exists = knownIds.has(target)
                return (
                  <a
                    href={href}
                    className={`wikilink ${exists ? 'exists' : 'missing'}`}
                    onClick={e => {
                      e.preventDefault()
                      if (exists) onNavigate(target)
                    }}
                  >
                    {children}
                  </a>
                )
              }
              return (
                <a href={href} target="_blank" rel="noreferrer" {...rest}>
                  {children}
                </a>
              )
            }
          }}
        >
          {note.body}
        </ReactMarkdown>
      </div>
    </aside>
  )
}
