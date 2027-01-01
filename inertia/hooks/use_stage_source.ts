import { hasResult } from '~/lib/node_states'
import { describeStage, NODE_SPECS, STAGE_SPECS, type NodeKind } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

/** Tells a source node whether the stage before its own has a finished result. */
export function useStageSource(kind: NodeKind) {
  const { needs } = STAGE_SPECS[NODE_SPECS[kind].stage]
  if (!needs) throw new Error(`Node ${kind} is not a source of a later stage`)
  const isReady = usePipelineStore((state) => hasResult(state.nodeStates, needs))
  return { origin: describeStage(needs), isReady }
}
