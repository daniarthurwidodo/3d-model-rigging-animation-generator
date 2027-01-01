import { useQuery } from '@tanstack/react-query'
import { fetchEstimate } from '~/api/estimates'
import { getFinishedSteps } from '~/lib/node_states'
import type { RunRequest, Stage } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

const ESTIMATE_KEY = 'estimate'

export function useCostEstimate(stage: Stage, isOpen: boolean) {
  const edges = usePipelineStore((state) => state.edges)
  const settings = usePipelineStore((state) => state.settings)
  const nodeStates = usePipelineStore((state) => state.nodeStates)
  const request: RunRequest = {
    stage,
    links: edges.map(({ source, target, targetHandle }) => ({ source, target, targetHandle })),
    settings,
    finishedSteps: getFinishedSteps(nodeStates, stage),
  }

  // No cache: callers hide old data while isFetching, so each review shows a fresh balance.
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: [ESTIMATE_KEY, request],
    queryFn: () => fetchEstimate(request),
    enabled: isOpen,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  })

  const canAfford = data !== undefined && data.remainingCents >= 0
  return { estimate: data, error, isFetching, canAfford, retry: refetch }
}
