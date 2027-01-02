import { unwrapEnvelope } from '~/lib/envelope'

const XSRF_COOKIE = 'XSRF-TOKEN'

function readCookie(name: string): string {
  const prefix = `${name}=`
  const cookie = document.cookie.split('; ').find((entry) => entry.startsWith(prefix))
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : ''
}

async function readBody(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    // The body is not JSON, for example a proxy error page. unwrapEnvelope shows a general message.
    return null
  }
}

export async function postJson<T>(path: string, payload: unknown): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-XSRF-TOKEN': readCookie(XSRF_COOKIE),
    },
    body: JSON.stringify(payload),
  })
  return unwrapEnvelope<T>(await readBody(response))
}
