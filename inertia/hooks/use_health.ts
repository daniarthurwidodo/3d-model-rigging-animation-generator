import { useQuery } from '@tanstack/react-query'
import { fetchHealth } from '~/api/health'
import { QUERY_KEYS } from '~/constants'

export function useHealth() {
  return useQuery({ queryKey: QUERY_KEYS.HEALTH, queryFn: fetchHealth })
}
