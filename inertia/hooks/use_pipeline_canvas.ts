import type { ColorMode } from '@xyflow/react'
import { usePrefersDark } from '~/hooks/use_prefers_dark'
import { canConnect, isNodeKind, NODE_SPECS, STAGE_SPECS, type Link } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

export function usePipelineCanvas() {
  const { nodes, edges, isRunning, activeTab, changeNodes, changeEdges, connect } =
    usePipelineStore()
  const colorMode: ColorMode = usePrefersDark() ? 'dark' : 'light'
  const isInStage = (id: string) =>
    isNodeKind(id) && STAGE_SPECS[NODE_SPECS[id].stage].tab === activeTab

  return {
    colorMode,
    activeTab,
    nodes: nodes.filter((node) => isInStage(node.id)),
    edges: edges.filter((edge) => isInStage(edge.target)),
    isLocked: isRunning,
    changeNodes,
    changeEdges,
    connect,
    isValidConnection: (link: Link) => canConnect(link, edges),
  }
}
