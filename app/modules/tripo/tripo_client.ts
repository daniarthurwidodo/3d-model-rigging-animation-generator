import { readWithRetry, type RequestOptions } from '#services/retry'

const TRIPO_API_URL = 'https://openapi.tripo3d.ai/v3'
const REQUEST_TIMEOUT_MS = 5_000

interface BalanceResponse {
  data?: { balance?: unknown }
}

/** Tripo reports the balance in credits. One credit is one US cent. */
export async function fetchBalanceCents(apiKey: string, options?: RequestOptions): Promise<number> {
  const response = await readWithRetry(
    (fetchFn) =>
      fetchFn(`${TRIPO_API_URL}/account/balance`, {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      }),
    options
  )
  if (!response.ok) throw new Error(`Tripo balance request failed: HTTP ${response.status}`)

  const body = (await response.json()) as BalanceResponse
  const credits = body.data?.balance
  if (typeof credits !== 'number' || !Number.isFinite(credits)) {
    throw new Error('Tripo balance response has no valid balance')
  }
  return Math.floor(credits)
}
