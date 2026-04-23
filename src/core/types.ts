export type Status = 'unknown' | 'learning' | 'learned'

export interface Frontmatter {
  difficulty?: number
  category?: string
  status?: Status
  aliases?: string[]
  prereqs?: string[]
}

export interface Note {
  id: string
  title: string
  body: string
  frontmatter: Frontmatter
  wikilinks: string[]
}

export interface GraphNode {
  id: string
  label: string
  difficulty: number
  category: string
  status: Status
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  kind: 'wikilink' | 'prereq'
}

export interface Graph {
  nodes: GraphNode[]
  edges: GraphEdge[]
}
