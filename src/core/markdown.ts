import yaml from 'js-yaml'
import type { Frontmatter, Note } from './types'

const WIKILINK_RE = /\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g
const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/

export function extractWikilinks(body: string): string[] {
  const out = new Set<string>()
  for (const m of body.matchAll(WIKILINK_RE)) {
    out.add(m[1].trim())
  }
  return [...out]
}

function splitFrontmatter(raw: string): { data: Frontmatter; content: string } {
  const m = raw.match(FRONTMATTER_RE)
  if (!m) return { data: {}, content: raw }
  try {
    const data = (yaml.load(m[1]) ?? {}) as Frontmatter
    return { data, content: m[2] }
  } catch (err) {
    console.warn('Failed to parse frontmatter:', err)
    return { data: {}, content: m[2] }
  }
}

export function parseNote(id: string, raw: string): Note {
  const { data, content } = splitFrontmatter(raw)
  return {
    id,
    title: id,
    body: content,
    frontmatter: data,
    wikilinks: extractWikilinks(content)
  }
}
