import { hasResult } from '~/lib/node_states'
import { STAGE_ORDER, STAGE_SPECS } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

export function useStageTabs() {
  const activeStage = usePipelineStore((state) => state.activeStage)
  const setActiveStage = usePipelineStore((state) => state.setActiveStage)
  const nodeStates = usePipelineStore((state) => state.nodeStates)
  const stages = STAGE_ORDER.map((stage) => ({
    stage,
    title: STAGE_SPECS[stage].title,
    isDone: hasResult(nodeStates, stage),
  }))
  return { stages, activeStage, setActiveStage }
}
