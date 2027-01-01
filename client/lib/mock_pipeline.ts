import type { Edge, Node } from '@xyflow/react'
import { NODE_KIND, PORT, type NodeKind, type PipelineSettings } from '~/lib/pipeline'

export const PIPELINE_NODE_TYPE = 'pipeline'

function createNode(kind: NodeKind, x: number, y: number): Node {
  return { id: kind, type: PIPELINE_NODE_TYPE, position: { x, y }, data: {}, deletable: false }
}

function createEdge(source: NodeKind, target: NodeKind, targetHandle: string): Edge {
  return {
    id: `${source}-${target}-${targetHandle}`,
    source,
    target,
    sourceHandle: PORT.OUTPUT,
    targetHandle,
  }
}

export const MOCK_NODES: Node[] = [
  createNode(NODE_KIND.IMAGE, 0, 0),
  createNode(NODE_KIND.PROMPT, 0, 360),
  createNode(NODE_KIND.EDIT_IMAGE, 320, 160),
  createNode(NODE_KIND.GENERATE, 640, 120),
  createNode(NODE_KIND.RIG_CHECK, 960, 160),
  createNode(NODE_KIND.RIG, 1280, 160),
  createNode(NODE_KIND.ANIMATE, 1600, 80),
  createNode(NODE_KIND.PREVIEW, 1920, 120),
]

export const MOCK_EDGES: Edge[] = [
  createEdge(NODE_KIND.IMAGE, NODE_KIND.EDIT_IMAGE, PORT.IMAGE),
  createEdge(NODE_KIND.PROMPT, NODE_KIND.EDIT_IMAGE, PORT.TEXT),
  createEdge(NODE_KIND.EDIT_IMAGE, NODE_KIND.GENERATE, PORT.SOURCE),
  createEdge(NODE_KIND.GENERATE, NODE_KIND.RIG_CHECK, PORT.MODEL),
  createEdge(NODE_KIND.RIG_CHECK, NODE_KIND.RIG, PORT.MODEL),
  createEdge(NODE_KIND.RIG, NODE_KIND.ANIMATE, PORT.MODEL),
  createEdge(NODE_KIND.ANIMATE, NODE_KIND.PREVIEW, PORT.MODEL),
]

export const MOCK_SETTINGS: PipelineSettings = {
  image: { url: '/sample-character.svg', name: 'Sample character' },
  prompt: { text: '' },
  generate: { modelVersion: 'H3.1', faceLimit: 50_000 },
  animate: { presets: ['walk'] },
}
