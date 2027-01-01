import type { NodeKind } from '~/lib/pipeline'

const MOCK_STEP_MS = 800
const FAIL_PARAM = 'fail'

let hasFailedOnce = false

/** Open the app with "?fail=rig" to make that step fail once, so that retry can be tried. */
function shouldFail(kind: NodeKind): boolean {
  const isChosen = new URLSearchParams(window.location.search).get(FAIL_PARAM) === kind
  if (!isChosen || hasFailedOnce) return false
  hasFailedOnce = true
  return true
}

export async function runMockStep(kind: NodeKind): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_STEP_MS))
  if (shouldFail(kind)) throw new Error('This step failed. Retry continues from here.')
}
