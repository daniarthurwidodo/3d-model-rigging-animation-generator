import {
  addEdge,
  type Connection,
  type Edge,
  type EdgeChangeset,
  type Node,
  type NodeChangeset,
} from '@xyflow/react'
import { create } from 'zustand'
import { MOCK_EDGES, MOCK_NODES, MOCK_SETTINGS } from '~/lib/mock_pipeline'
import { canConnect, type NodeKind, type PipelineSettings } from '~/lib/pipeline'

export const NODE_STATUS = {
  IDLE: 'idle',
  RUNNING: 'running',
  DONE: 'done',
  SKIPPED: 'skipped',
  ERROR: 'error',
} as const
export type NodeStatus = (typeof NODE_STATUS)[keyof typeof NODE_STATUS]

export interface NodeState {
  status: NodeStatus
  message?: string
}

type NodeStates = Partial<Record<NodeKind, NodeState>>

interface PipelineState {
  nodes: Node[]
  edges: Edge[]
  settings: PipelineSettings
  nodeStates: NodeStates
  isRunning: boolean
  changeNodes: (changes: NodeChangeset) => void
  changeEdges: (changes: EdgeChangeset) => void
  connect: (connection: Connection) => void
  updateSettings: <K extends keyof PipelineSettings>(
    kind: K,
    patch: Partial<PipelineSettings[K]>
  ) => void
  setNodeStates: (nodeStates: NodeStates) => void
  setNodeState: (kind: NodeKind, nodeState: NodeState) => void
  setIsRunning: (isRunning: boolean) => void
  reset: () => void
}

const EDGE_REMOVED = 'remove'

const INITIAL_STATE = {
  nodes: MOCK_NODES,
  edges: MOCK_EDGES,
  settings: MOCK_SETTINGS,
  nodeStates: {},
  isRunning: false,
}

export const usePipelineStore = create<PipelineState>((set) => ({
  ...INITIAL_STATE,
  changeNodes: (changes) => set((state) => ({ nodes: changes.applyTo(state.nodes) })),
  changeEdges: (changes) =>
    set((state) => ({
      edges: changes.applyTo(state.edges),
      nodeStates: changes.getByType(EDGE_REMOVED).length > 0 ? {} : state.nodeStates,
    })),
  connect: (connection) =>
    set((state) => {
      if (!canConnect(connection, state.edges)) return state
      return { edges: addEdge(connection, state.edges), nodeStates: {} }
    }),
  updateSettings: (kind, patch) =>
    set((state) => ({
      settings: { ...state.settings, [kind]: { ...state.settings[kind], ...patch } },
      nodeStates: {},
    })),
  setNodeStates: (nodeStates) => set({ nodeStates }),
  setNodeState: (kind, nodeState) =>
    set((state) => ({ nodeStates: { ...state.nodeStates, [kind]: nodeState } })),
  setIsRunning: (isRunning) => set({ isRunning }),
  reset: () => set(INITIAL_STATE),
}))
