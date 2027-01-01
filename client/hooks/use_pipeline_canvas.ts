import { canConnect, type Link } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

export function usePipelineCanvas() {
  const { nodes, edges, isRunning, changeNodes, changeEdges, connect } = usePipelineStore()
  return {
    nodes,
    edges,
    isLocked: isRunning,
    changeNodes,
    changeEdges,
    connect,
    isValidConnection: (link: Link) => canConnect(link, edges),
  }
}
