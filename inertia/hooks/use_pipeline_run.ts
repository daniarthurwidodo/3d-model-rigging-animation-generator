import { useState } from 'react'
import {
  clearStagesFrom,
  clearStepsOf,
  findMissingResult,
  getTabActions,
  NODE_STATUS,
} from '~/lib/node_states'
import { planRun, type RunStep, type Stage } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

const MOCK_STEP_MS = 800

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Returns the steps to run, or null after marking the nodes that need attention. */
function prepareSteps(stage: Stage): RunStep[] | null {
  const { edges, settings, nodeStates, setNodeStates } = usePipelineStore.getState()
  const { steps, problems } = planRun({ stage, links: edges, settings })
  const missingResult = findMissingResult(nodeStates, stage)
  const allProblems = missingResult ? [missingResult, ...problems] : problems
  const errors = allProblems.map(({ kind, message }) => [
    kind,
    { status: NODE_STATUS.ERROR, message },
  ])
  setNodeStates({ ...clearStepsOf(nodeStates, stage), ...Object.fromEntries(errors) })
  return allProblems.length > 0 ? null : steps
}

async function runMock(stage: Stage): Promise<void> {
  const { isRunning, setIsRunning, setNodeState, setNodeStates } = usePipelineStore.getState()
  const steps = isRunning ? null : prepareSteps(stage)
  if (!steps) return

  setNodeStates(clearStagesFrom(usePipelineStore.getState().nodeStates, stage))
  setIsRunning(true)
  for (const { kind, isSkipped } of steps) {
    if (isSkipped) {
      setNodeState(kind, { status: NODE_STATUS.SKIPPED })
      continue
    }
    setNodeState(kind, { status: NODE_STATUS.RUNNING })
    await wait(MOCK_STEP_MS)
    setNodeState(kind, { status: NODE_STATUS.DONE })
  }
  setIsRunning(false)
}

export function usePipelineRun() {
  const isRunning = usePipelineStore((state) => state.isRunning)
  const reset = usePipelineStore((state) => state.reset)
  const activeTab = usePipelineStore((state) => state.activeTab)
  const nodeStates = usePipelineStore((state) => state.nodeStates)
  const { next, repeat } = getTabActions(nodeStates, activeTab)
  const [reviewStage, setReviewStage] = useState<Stage>(next)
  const [isReviewing, setIsReviewing] = useState(false)

  return {
    isRunning,
    isReviewing,
    reviewStage,
    next,
    repeat,
    reset,
    review: (stage: Stage) => {
      setReviewStage(stage)
      setIsReviewing(prepareSteps(stage) !== null)
    },
    cancelReview: () => setIsReviewing(false),
    confirm: () => {
      setIsReviewing(false)
      return runMock(reviewStage)
    },
  }
}
