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
  createNode(NODE_KIND.PROMPT, 0, 300),
  createNode(NODE_KIND.EDIT_IMAGE, 300, 140),
  createNode(NODE_KIND.GENERATE, 600, 110),
  createNode(NODE_KIND.SHAPE_PREVIEW, 900, 110),
  createNode(NODE_KIND.TEXTURE, 1200, 140),
  createNode(NODE_KIND.MODEL_PREVIEW, 1500, 110),
  createNode(NODE_KIND.MODEL_SOURCE, 0, 0),
  createNode(NODE_KIND.RIG_CHECK, 300, 0),
  createNode(NODE_KIND.RIG, 600, 0),
  createNode(NODE_KIND.RIG_PREVIEW, 900, 0),
  createNode(NODE_KIND.RIG_SOURCE, 0, 0),
  createNode(NODE_KIND.ANIMATE, 300, 0),
  createNode(NODE_KIND.ANIMATION_PREVIEW, 600, 0),
]

export const MOCK_EDGES: Edge[] = [
  createEdge(NODE_KIND.IMAGE, NODE_KIND.EDIT_IMAGE, PORT.IMAGE),
  createEdge(NODE_KIND.PROMPT, NODE_KIND.EDIT_IMAGE, PORT.TEXT),
  createEdge(NODE_KIND.EDIT_IMAGE, NODE_KIND.GENERATE, PORT.SOURCE),
  createEdge(NODE_KIND.GENERATE, NODE_KIND.SHAPE_PREVIEW, PORT.MODEL),
  createEdge(NODE_KIND.SHAPE_PREVIEW, NODE_KIND.TEXTURE, PORT.MODEL),
  createEdge(NODE_KIND.TEXTURE, NODE_KIND.MODEL_PREVIEW, PORT.MODEL),
  createEdge(NODE_KIND.MODEL_SOURCE, NODE_KIND.RIG_CHECK, PORT.MODEL),
  createEdge(NODE_KIND.RIG_CHECK, NODE_KIND.RIG, PORT.MODEL),
  createEdge(NODE_KIND.RIG, NODE_KIND.RIG_PREVIEW, PORT.MODEL),
  createEdge(NODE_KIND.RIG_SOURCE, NODE_KIND.ANIMATE, PORT.MODEL),
  createEdge(NODE_KIND.ANIMATE, NODE_KIND.ANIMATION_PREVIEW, PORT.MODEL),
]

export const MOCK_SETTINGS: PipelineSettings = {
  image: { url: '/sample-character.svg', name: 'Sample character' },
  prompt: { text: '' },
  generate: { modelVersion: 'H3.1', faceLimit: 50_000 },
  modelSource: { modelId: null },
  rigSource: { modelId: null },
  animate: { presets: ['walk'] },
}
