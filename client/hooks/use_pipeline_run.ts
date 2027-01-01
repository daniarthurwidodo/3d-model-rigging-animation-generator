import { planRun } from '~/lib/pipeline'
import { NODE_STATUS, usePipelineStore } from '~/stores/use_pipeline_store'

const MOCK_STEP_MS = 800

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function runMock(): Promise<void> {
  const { edges, settings, isRunning, setIsRunning, setNodeState, setNodeStates } =
    usePipelineStore.getState()
  if (isRunning) return

  const { steps, problems } = planRun(edges, settings)
  if (problems.length > 0) {
    const errors = problems.map(({ kind, message }) => [
      kind,
      { status: NODE_STATUS.ERROR, message },
    ])
    setNodeStates(Object.fromEntries(errors))
    return
  }

  setNodeStates({})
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
  return { isRunning, run: runMock, reset }
}
