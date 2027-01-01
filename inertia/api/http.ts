const XSRF_COOKIE = 'XSRF-TOKEN'
const FALLBACK_ERROR = 'Something went wrong. Try again.'

interface ErrorBody {
  message?: string
  errors?: { message: string }[]
}

function readCookie(name: string): string {
  const prefix = `${name}=`
  const cookie = document.cookie.split('; ').find((entry) => entry.startsWith(prefix))
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : ''
}

async function readError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as ErrorBody
    return body.message ?? body.errors?.[0]?.message ?? FALLBACK_ERROR
  } catch {
    // The body is not JSON, for example a proxy error page.
    return FALLBACK_ERROR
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
  if (!response.ok) throw new Error(await readError(response))
  return (await response.json()) as T
}
