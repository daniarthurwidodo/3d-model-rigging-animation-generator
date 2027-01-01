import {
  describeStage,
  getTabStages,
  NODE_SPECS,
  STAGE_ORDER,
  STAGE_SPECS,
  type NodeKind,
  type Stage,
  type Tab,
} from './pipeline.js'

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

export type NodeStates = Partial<Record<NodeKind, NodeState>>

function keepStates(
  states: NodeStates,
  shouldKeep: (kind: NodeKind, state: NodeState) => boolean
): NodeStates {
  const entries = Object.entries(states) as [NodeKind, NodeState][]
  return Object.fromEntries(entries.filter(([kind, state]) => shouldKeep(kind, state)))
}

export function hasResult(states: NodeStates, stage: Stage): boolean {
  return states[STAGE_SPECS[stage].result]?.status === NODE_STATUS.DONE
}

/** For a new run: later stages were built from the result that is about to be replaced. */
export function clearStagesFrom(states: NodeStates, stage: Stage): NodeStates {
  const firstCleared = STAGE_ORDER.indexOf(stage)
  return keepStates(states, (kind) => STAGE_ORDER.indexOf(NODE_SPECS[kind].stage) < firstCleared)
}

/** For an edit: the finished result stays usable, because an edit does not change it. */
export function clearStepsOf(states: NodeStates, stage: Stage): NodeStates {
  return keepStates(states, (kind, { status }) => {
    const isResult = kind === STAGE_SPECS[stage].result && status === NODE_STATUS.DONE
    return isResult || NODE_SPECS[kind].stage !== stage
  })
}

export function findMissingResult(states: NodeStates, stage: Stage) {
  const { source, needs } = STAGE_SPECS[stage]
  if (!source || !needs || hasResult(states, needs)) return null
  return { kind: source, message: `Finish ${describeStage(needs)} first.` }
}

/** `next` is the main action of a tab. `repeat` has the earlier stages that can run again. */
export function getTabActions(states: NodeStates, tab: Tab): { next: Stage; repeat: Stage[] } {
  const stages = getTabStages(tab)
  const next = stages.find((stage) => !hasResult(states, stage)) ?? stages[stages.length - 1]
  return { next, repeat: stages.slice(0, stages.indexOf(next)) }
}
