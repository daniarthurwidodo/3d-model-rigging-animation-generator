import { Exception } from '@adonisjs/core/exceptions'
import logger from '@adonisjs/core/services/logger'
import { priceRun } from '#services/pricing_service'
import { fetchBalanceCents } from '#services/tripo_client'
import env from '#start/env'
import type { Balance, Estimate, EstimateRequest } from '../../inertia/lib/estimate.js'
import { canConnect, planRun } from '../../inertia/lib/pipeline.js'

const MOCK_BALANCE_CENTS = 1000
const HTTP_UNPROCESSABLE = 422
const HTTP_BAD_GATEWAY = 502

async function getBalance(): Promise<Balance> {
  const apiKey = env.get('TRIPO_API_KEY')
  if (!apiKey) return { cents: MOCK_BALANCE_CENTS, isMock: true }
  try {
    return { cents: await fetchBalanceCents(apiKey), isMock: false }
  } catch (error) {
    logger.error({ err: error }, 'Could not read the Tripo balance')
    throw new Exception('Could not read your Tripo balance.', { status: HTTP_BAD_GATEWAY })
  }
}

function assertRunnable({ links, settings }: EstimateRequest): void {
  const areLinksValid = links.every((link, index) => canConnect(link, links.slice(0, index)))
  const problem = areLinksValid
    ? planRun(links, settings).problems[0]?.message
    : 'The flow has an invalid link.'
  if (problem) throw new Exception(problem, { status: HTTP_UNPROCESSABLE })
}

export async function createEstimate(request: EstimateRequest): Promise<Estimate> {
  assertRunnable(request)
  const lines = priceRun(request)
  const totalCents = lines.reduce((sum, line) => sum + line.cents, 0)
  const balance = await getBalance()
  return { lines, totalCents, balance, remainingCents: balance.cents - totalCents }
}
