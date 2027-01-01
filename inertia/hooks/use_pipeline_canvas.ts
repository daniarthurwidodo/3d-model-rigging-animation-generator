import type { ColorMode } from '@xyflow/react'
import { usePrefersDark } from '~/hooks/use_prefers_dark'
import { canConnect, isNodeKind, NODE_SPECS, type Link } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

export function usePipelineCanvas() {
  const { nodes, edges, isRunning, activeStage, changeNodes, changeEdges, connect } =
    usePipelineStore()
  const colorMode: ColorMode = usePrefersDark() ? 'dark' : 'light'
  const isInStage = (id: string) => isNodeKind(id) && NODE_SPECS[id].stage === activeStage

  return {
    colorMode,
    activeStage,
    nodes: nodes.filter((node) => isInStage(node.id)),
    edges: edges.filter((edge) => isInStage(edge.target)),
    isLocked: isRunning,
    changeNodes,
    changeEdges,
    connect,
    isValidConnection: (link: Link) => canConnect(link, edges),
  }
}
