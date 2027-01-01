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
import { SAMPLE_MODELS, SOURCE_NODES, type LibraryModel } from '~/lib/model_library'
import { clearStepsOf, type NodeState, type NodeStates } from '~/lib/node_states'
import {
  canConnect,
  isNodeKind,
  NODE_SPECS,
  TAB,
  type NodeKind,
  type PipelineSettings,
  type Tab,
} from '~/lib/pipeline'

interface PipelineState {
  nodes: Node[]
  edges: Edge[]
  settings: PipelineSettings
  nodeStates: NodeStates
  models: LibraryModel[]
  isRunning: boolean
  activeTab: Tab
  changeNodes: (changes: NodeChangeset) => void
  changeEdges: (changes: EdgeChangeset) => void
  connect: (connection: Connection) => void
  updateSettings: <K extends keyof PipelineSettings>(
    kind: K,
    patch: Partial<PipelineSettings[K]>
  ) => void
  addModel: (model: LibraryModel) => void
  setNodeStates: (nodeStates: NodeStates) => void
  setNodeState: (kind: NodeKind, nodeState: NodeState) => void
  setIsRunning: (isRunning: boolean) => void
  setActiveTab: (activeTab: Tab) => void
  reset: () => void
}

const EDGE_REMOVED = 'remove'

function clearEditedStage(states: NodeStates, nodeId: string): NodeStates {
  return isNodeKind(nodeId) ? clearStepsOf(states, NODE_SPECS[nodeId].stage) : states
}

const INITIAL_STATE = {
  nodes: MOCK_NODES,
  edges: MOCK_EDGES,
  settings: MOCK_SETTINGS,
  nodeStates: {},
  isRunning: false,
}

export const usePipelineStore = create<PipelineState>((set, get) => ({
  ...INITIAL_STATE,
  activeTab: TAB.MODEL,
  models: SAMPLE_MODELS,
  changeNodes: (changes) => set((state) => ({ nodes: changes.applyTo(state.nodes) })),
  changeEdges: (changes) =>
    set((state) => {
      const removedIds = changes.getByType(EDGE_REMOVED).map((change) => change.id)
      const removed = state.edges.filter((edge) => removedIds.includes(edge.id))
      return {
        edges: changes.applyTo(state.edges),
        nodeStates: removed.reduce(
          (states, edge) => clearEditedStage(states, edge.target),
          state.nodeStates
        ),
      }
    }),
  connect: (connection) =>
    set((state) => {
      if (!canConnect(connection, state.edges)) return state
      return {
        edges: addEdge(connection, state.edges),
        nodeStates: clearEditedStage(state.nodeStates, connection.target),
      }
    }),
  updateSettings: (kind, patch) =>
    set((state) => ({
      settings: { ...state.settings, [kind]: { ...state.settings[kind], ...patch } },
      nodeStates: clearEditedStage(state.nodeStates, kind),
    })),
  addModel: (model) => {
    set((state) => ({ models: [...state.models, model] }))
    get().updateSettings(SOURCE_NODES[model.type], { modelId: model.id })
  },
  setNodeStates: (nodeStates) => set({ nodeStates }),
  setNodeState: (kind, nodeState) =>
    set((state) => ({ nodeStates: { ...state.nodeStates, [kind]: nodeState } })),
  setIsRunning: (isRunning) => set({ isRunning }),
  setActiveTab: (activeTab) => set({ activeTab }),
  reset: () => set(INITIAL_STATE),
}))
