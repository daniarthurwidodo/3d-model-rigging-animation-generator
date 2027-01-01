import type { ColorMode } from '@xyflow/react'
import { usePrefersDark } from '~/hooks/use_prefers_dark'
import { canConnect, type Link } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

export function usePipelineCanvas() {
  const { nodes, edges, isRunning, changeNodes, changeEdges, connect } = usePipelineStore()
  const colorMode: ColorMode = usePrefersDark() ? 'dark' : 'light'
  return {
    colorMode,
    nodes,
    edges,
    isLocked: isRunning,
    changeNodes,
    changeEdges,
    connect,
    isValidConnection: (link: Link) => canConnect(link, edges),
  }
}
