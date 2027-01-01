import { useState } from 'react'
import { runMockStep } from '~/lib/mock_run'
import { createResult } from '~/lib/model_library'
import {
  clearStagesFrom,
  clearStepsOf,
  findMissingResult,
  getFinishedSteps,
  getTabActions,
  hasFailed,
  NODE_STATUS,
} from '~/lib/node_states'
import { planRun, STAGE_SPECS, type RunStep, type Stage } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

/** Returns the steps to run, or null after marking the nodes that need attention. */
function prepareSteps(stage: Stage): RunStep[] | null {
  const { edges, settings, nodeStates, setNodeStates } = usePipelineStore.getState()
  const finishedSteps = getFinishedSteps(nodeStates, stage)
  const { steps, problems } = planRun({ stage, links: edges, settings, finishedSteps })
  const missingResult = findMissingResult(nodeStates, stage)
  const allProblems = missingResult ? [missingResult, ...problems] : problems
  if (allProblems.length === 0) return steps

  const errors = allProblems.map(({ kind, message }) => [
    kind,
    { status: NODE_STATUS.ERROR, message },
  ])
  setNodeStates({ ...clearStepsOf(nodeStates, stage), ...Object.fromEntries(errors) })
  return null
}

/** Returns false when the step failed. */
async function runStep({ kind, isSkipped }: RunStep): Promise<boolean> {
  const { setNodeState } = usePipelineStore.getState()
  if (isSkipped) {
    setNodeState(kind, { status: NODE_STATUS.SKIPPED })
    return true
  }
  setNodeState(kind, { status: NODE_STATUS.RUNNING })
  try {
    await runMockStep(kind)
    setNodeState(kind, { status: NODE_STATUS.DONE })
    return true
  } catch (error) {
    const message = error instanceof Error ? error.message : 'This step failed.'
    setNodeState(kind, { status: NODE_STATUS.FAILED, message })
    return false
  }
}

async function runSteps(steps: RunStep[]): Promise<boolean> {
  for (const step of steps) {
    if (!(await runStep(step))) return false
  }
  return true
}

async function runMock(stage: Stage): Promise<void> {
  const { isRunning, nodeStates, settings, models, setIsRunning, setNodeStates, addModel } =
    usePipelineStore.getState()
  const steps = isRunning ? null : prepareSteps(stage)
  if (!steps) return

  if (!hasFailed(nodeStates, stage)) setNodeStates(clearStagesFrom(nodeStates, stage))
  setIsRunning(true)
  const isFinished = await runSteps(steps)
  const result = isFinished ? createResult({ stage, models, settings }) : null
  if (result) addModel(result)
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
    nextAction: hasFailed(nodeStates, next)
      ? `Retry ${STAGE_SPECS[next].title.toLowerCase()}`
      : STAGE_SPECS[next].action,
    isRetry: hasFailed(nodeStates, next),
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
