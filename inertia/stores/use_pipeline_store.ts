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
import { clearStepsOf, type NodeState, type NodeStates } from '~/lib/node_states'
import { canConnect, STAGE, type NodeKind, type PipelineSettings, type Stage } from '~/lib/pipeline'

interface PipelineState {
  nodes: Node[]
  edges: Edge[]
  settings: PipelineSettings
  nodeStates: NodeStates
  isRunning: boolean
  activeStage: Stage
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
  setActiveStage: (activeStage: Stage) => void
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
  activeStage: STAGE.MODEL,
  changeNodes: (changes) => set((state) => ({ nodes: changes.applyTo(state.nodes) })),
  changeEdges: (changes) =>
    set((state) => ({
      edges: changes.applyTo(state.edges),
      nodeStates:
        changes.getByType(EDGE_REMOVED).length > 0
          ? clearStepsOf(state.nodeStates, state.activeStage)
          : state.nodeStates,
    })),
  connect: (connection) =>
    set((state) => {
      if (!canConnect(connection, state.edges)) return state
      return {
        edges: addEdge(connection, state.edges),
        nodeStates: clearStepsOf(state.nodeStates, state.activeStage),
      }
    }),
  updateSettings: (kind, patch) =>
    set((state) => ({
      settings: { ...state.settings, [kind]: { ...state.settings[kind], ...patch } },
      nodeStates: clearStepsOf(state.nodeStates, state.activeStage),
    })),
  setNodeStates: (nodeStates) => set({ nodeStates }),
  setNodeState: (kind, nodeState) =>
    set((state) => ({ nodeStates: { ...state.nodeStates, [kind]: nodeState } })),
  setIsRunning: (isRunning) => set({ isRunning }),
  setActiveStage: (activeStage) => set({ activeStage }),
  reset: () => set(INITIAL_STATE),
}))
