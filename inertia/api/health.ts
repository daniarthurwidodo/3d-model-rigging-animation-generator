import { API_PATHS } from '~/constants'

export interface HealthResponse {
  status: string
}

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(API_PATHS.HEALTH)
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`)
  return (await res.json()) as HealthResponse
}
