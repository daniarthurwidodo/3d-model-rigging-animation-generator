const MAX_TRIES = 3
const FIRST_DELAY_MS = 500
const BACKOFF_FACTOR = 2
const HTTP_TOO_MANY_REQUESTS = 429
const HTTP_SERVER_ERROR = 500

export interface RequestOptions {
  fetchFn?: typeof fetch
  wait?: (ms: number) => Promise<void>
}

const waitFor = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function isTemporary({ status }: Response): boolean {
  return status === HTTP_TOO_MANY_REQUESTS || status >= HTTP_SERVER_ERROR
}

/**
 * Repeats a request after a network error, a rate limit or a server error.
 * Use it only for requests that read data. A repeated create request can charge the user twice.
 */
export async function readWithRetry(
  send: (fetchFn: typeof fetch) => Promise<Response>,
  { fetchFn = fetch, wait = waitFor }: RequestOptions = {}
): Promise<Response> {
  for (let tries = 1; tries < MAX_TRIES; tries++) {
    // The last try is outside the loop, so its error reaches the caller.
    const response = await send(fetchFn).catch(() => null)
    if (response && !isTemporary(response)) return response
    await wait(FIRST_DELAY_MS * BACKOFF_FACTOR ** (tries - 1))
  }
  return send(fetchFn)
}
