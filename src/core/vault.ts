import { parseNote } from './markdown'
import type { Graph, GraphEdge, GraphNode, Note } from './types'

// Dev-time: bundle all md files under /src/vault as raw strings.
// When migrating to File System Access API later, swap this adapter.
const RAW = import.meta.glob('../vault/*.md', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>

export function loadVault(): Map<string, Note> {
  const notes = new Map<string, Note>()
  for (const [path, raw] of Object.entries(RAW)) {
    const filename = path.split('/').pop()!.replace(/\.md$/, '')
    notes.set(filename, parseNote(filename, raw))
  }
  return notes
}

export function buildGraph(notes: Map<string, Note>): Graph {
  const nodes: GraphNode[] = []
  const edges: GraphEdge[] = []

  for (const note of notes.values()) {
    nodes.push({
      id: note.id,
      label: note.title,
      difficulty: note.frontmatter.difficulty ?? 1,
      category: note.frontmatter.category ?? 'misc',
      status: note.frontmatter.status ?? 'unknown'
    })
  }

  const edgeSeen = new Set<string>()
  const pairSeen = new Set<string>()
  const pairKey = (a: string, b: string) => (a < b ? `${a}\u0000${b}` : `${b}\u0000${a}`)

  const addEdge = (source: string, target: string, kind: GraphEdge['kind']) => {
    if (!notes.has(target) || source === target) return
    const id = `${source}__${kind}__${target}`
    if (edgeSeen.has(id)) return
    const pk = pairKey(source, target)
    if (pairSeen.has(pk)) return
    edgeSeen.add(id)
    pairSeen.add(pk)
    edges.push({ id, source, target, kind })
  }

  // Prereq edges first (preferred: directional, shows learning order).
  for (const note of notes.values()) {
    for (const pre of note.frontmatter.prereqs ?? []) addEdge(pre, note.id, 'prereq')
  }
  // Wikilink edges only added if this node pair isn't already a prereq edge.
  for (const note of notes.values()) {
    for (const link of note.wikilinks) addEdge(note.id, link, 'wikilink')
  }

  return { nodes, edges }
}
