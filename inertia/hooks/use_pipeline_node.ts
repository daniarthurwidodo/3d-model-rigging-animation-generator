import { isNodeKind, NODE_SPECS } from '~/lib/pipeline'
import { NODE_STATUS } from '~/lib/node_states'
import { usePipelineStore } from '~/stores/use_pipeline_store'

export function usePipelineNode(id: string) {
  if (!isNodeKind(id)) throw new Error(`Unknown pipeline node: ${id}`)
  const nodeState = usePipelineStore((state) => state.nodeStates[id])
  const isLocked = usePipelineStore((state) => state.isRunning)
  return {
    kind: id,
    title: NODE_SPECS[id].title,
    status: nodeState?.status ?? NODE_STATUS.IDLE,
    message: nodeState?.message,
    isLocked,
  }
}
