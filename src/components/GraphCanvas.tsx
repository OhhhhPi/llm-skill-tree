import { useEffect, useRef } from 'react'
import cytoscape, { Core, ElementDefinition } from 'cytoscape'
import cola from 'cytoscape-cola'
import dagre from 'cytoscape-dagre'
import type { Graph } from '../core/types'

cytoscape.use(cola as any)
cytoscape.use(dagre as any)

const COLA_OPTIONS = {
  name: 'cola',
  animate: true,
  randomize: false,
  avoidOverlap: true,
  nodeSpacing: 30,
  edgeLength: 150,
  maxSimulationTime: 4000,
  flow: { axis: 'x', minSeparation: 40 }
}

// Seed layout: dagre lays down a proper LR hierarchy; cola then refines it
// while preserving the flow and enforcing no-overlap with node-size awareness.
const SEED_OPTIONS = {
  name: 'dagre',
  rankDir: 'LR',
  nodeSep: 35,
  edgeSep: 15,
  rankSep: 110,
  animate: false
}

const CATEGORY_COLORS: Record<string, string> = {
  math: '#7aa2f7',
  basics: '#9ece6a',
  attention: '#f7768e',
  architecture: '#e0af68',
  training: '#bb9af7',
  inference: '#7dcfff',
  system: '#ff9e64',
  application: '#f7768e',
  misc: '#9aa5ce'
}

const STATUS_BORDER: Record<string, string> = {
  unknown: '#3b4261',
  learning: '#e0af68',
  learned: '#9ece6a'
}

interface Props {
  graph: Graph
  selected: string | null
  onSelect: (id: string) => void
}

export function GraphCanvas({ graph, selected, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<Core | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const elements: ElementDefinition[] = [
      ...graph.nodes.map(n => ({
        data: {
          id: n.id,
          label: n.label,
          difficulty: n.difficulty,
          color: CATEGORY_COLORS[n.category] ?? CATEGORY_COLORS.misc,
          border: STATUS_BORDER[n.status] ?? STATUS_BORDER.unknown
        }
      })),
      ...graph.edges.map(e => ({
        data: { id: e.id, source: e.source, target: e.target, kind: e.kind }
      }))
    ]

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': 'data(color)',
            'border-color': 'data(border)',
            'border-width': 3,
            label: 'data(label)',
            color: '#c0caf5',
            'font-size': 11,
            'text-valign': 'bottom',
            'text-margin-y': 6,
            'text-outline-color': '#1a1b26',
            'text-outline-width': 2,
            width: 'mapData(difficulty, 1, 5, 20, 60)',
            height: 'mapData(difficulty, 1, 5, 20, 60)'
          }
        },
        {
          selector: 'node:selected',
          style: { 'border-color': '#ffffff', 'border-width': 4 }
        },
        {
          selector: 'edge',
          style: {
            width: 1.5,
            'line-color': '#414868',
            'curve-style': 'bezier',
            opacity: 0.7
          }
        },
        {
          selector: 'edge[kind = "prereq"]',
          style: {
            'line-color': '#7aa2f7',
            'target-arrow-shape': 'triangle',
            'target-arrow-color': '#7aa2f7',
            width: 2
          }
        }
      ],
      layout: SEED_OPTIONS,
      wheelSensitivity: 0.2
    })

    cy.on('tap', 'node', evt => onSelect(evt.target.id()))

    // Once the seed layout finishes (sync for breadthfirst animate:false),
    // run cola to refine while preserving the LR structure.
    cy.layout(COLA_OPTIONS).run()

    cyRef.current = cy
    return () => {
      cy.destroy()
      cyRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graph])

  useEffect(() => {
    const cy = cyRef.current
    if (!cy) return
    cy.$('node:selected').unselect()
    if (selected) {
      const node = cy.getElementById(selected)
      if (node) {
        node.select()
        cy.animate({ center: { eles: node }, zoom: 1.2 }, { duration: 400 })
      }
    }
  }, [selected])

  return <div ref={containerRef} className="graph-canvas" />
}
