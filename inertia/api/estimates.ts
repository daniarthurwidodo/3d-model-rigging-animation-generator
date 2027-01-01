import { postJson } from '~/api/http'
import type { Estimate, EstimateRequest } from '~/lib/estimate'

const ESTIMATES_PATH = '/api/estimates'

export function fetchEstimate(request: EstimateRequest): Promise<Estimate> {
  return postJson<Estimate>(ESTIMATES_PATH, request)
}
