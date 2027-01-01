import { postJson } from '~/api/http'
import type { Estimate } from '~/lib/estimate'
import type { RunRequest } from '~/lib/pipeline'

const ESTIMATES_PATH = '/api/estimates'

export function fetchEstimate(request: RunRequest): Promise<Estimate> {
  return postJson<Estimate>(ESTIMATES_PATH, request)
}
