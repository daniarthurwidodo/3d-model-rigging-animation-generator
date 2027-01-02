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
  /** The step did not start, because something is missing. */
  ERROR: 'error',
  /** The step ran and failed. The run can continue from here. */
  FAILED: 'failed',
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

/** For a new run: later stages of the tab were built from the result that will be replaced. */
export function clearStagesFrom(states: NodeStates, stage: Stage): NodeStates {
  const { tab } = STAGE_SPECS[stage]
  const cleared = getTabStages(tab).filter(
    (other) => STAGE_ORDER.indexOf(other) >= STAGE_ORDER.indexOf(stage)
  )
  return keepStates(states, (kind) => !cleared.includes(NODE_SPECS[kind].stage))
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
  if (stages.length === 0) throw new Error(`The ${tab} tab has no stages.`)
  const next = stages.find((stage) => !hasResult(states, stage)) ?? stages[stages.length - 1]
  return { next, repeat: stages.slice(0, stages.indexOf(next)) }
}

/** A tab with no stages, such as the preview tab, is never done. */
export function isTabDone(states: NodeStates, tab: Tab): boolean {
  const stages = getTabStages(tab)
  return stages.length > 0 && stages.every((stage) => hasResult(states, stage))
}

function getKinds(states: NodeStates, stage: Stage, status: NodeStatus): NodeKind[] {
  const kinds = Object.keys(states) as NodeKind[]
  return kinds.filter((kind) => NODE_SPECS[kind].stage === stage && states[kind]?.status === status)
}

export function hasFailed(states: NodeStates, stage: Stage): boolean {
  return getKinds(states, stage, NODE_STATUS.FAILED).length > 0
}

/** The steps that a retry keeps. Empty when the last run did not fail. */
export function getFinishedSteps(states: NodeStates, stage: Stage): NodeKind[] {
  return hasFailed(states, stage) ? getKinds(states, stage, NODE_STATUS.DONE) : []
}
