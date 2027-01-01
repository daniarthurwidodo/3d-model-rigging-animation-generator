import { useState } from 'react'
import { planRun, type RunStep } from '~/lib/pipeline'
import { NODE_STATUS, usePipelineStore } from '~/stores/use_pipeline_store'

const MOCK_STEP_MS = 800

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Returns the steps to run, or null after marking the nodes that need attention. */
function prepareSteps(): RunStep[] | null {
  const { edges, settings, setNodeStates } = usePipelineStore.getState()
  const { steps, problems } = planRun(edges, settings)
  const errors = problems.map(({ kind, message }) => [kind, { status: NODE_STATUS.ERROR, message }])
  setNodeStates(Object.fromEntries(errors))
  return problems.length > 0 ? null : steps
}

async function runMock(): Promise<void> {
  const { isRunning, setIsRunning, setNodeState } = usePipelineStore.getState()
  const steps = isRunning ? null : prepareSteps()
  if (!steps) return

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
  const [isReviewing, setIsReviewing] = useState(false)

  return {
    isRunning,
    isReviewing,
    reset,
    review: () => setIsReviewing(prepareSteps() !== null),
    cancelReview: () => setIsReviewing(false),
    confirm: () => {
      setIsReviewing(false)
      return runMock()
    },
  }
}
