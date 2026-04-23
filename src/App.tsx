import { useMemo, useState } from 'react'
import { GraphCanvas } from './components/GraphCanvas'
import { NotePanel } from './components/NotePanel'
import { buildGraph, loadVault } from './core/vault'

export function App() {
  const notes = useMemo(() => loadVault(), [])
  const graph = useMemo(() => buildGraph(notes), [notes])
  const knownIds = useMemo(() => new Set(notes.keys()), [notes])
  const [selected, setSelected] = useState<string | null>(null)

  const currentNote = selected ? notes.get(selected) ?? null : null

  return (
    <div className="app">
      <header className="topbar">
        <h1>LLM Skill Tree</h1>
        <span className="subtitle">
          {graph.nodes.length} 个知识点 · {graph.edges.length} 条关联
        </span>
      </header>
      <main className="workspace">
        <GraphCanvas graph={graph} selected={selected} onSelect={setSelected} />
        <NotePanel note={currentNote} knownIds={knownIds} onNavigate={setSelected} />
      </main>
    </div>
  )
}
