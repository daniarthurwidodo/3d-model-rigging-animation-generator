import { test } from '@japa/runner'
import { priceRun } from '#modules/estimates/pricing_service'
import { fetchBalanceCents } from '#modules/tripo/index'
import { clearStepsOf, getFinishedSteps, hasFailed } from '../../inertia/lib/node_states.js'
import { planRun, STAGE } from '../../inertia/lib/pipeline.js'
import { MOCK_LINKS, MOCK_SETTINGS } from './fixtures.js'

const done = { status: 'done' } as const
const failed = { status: 'failed', message: 'Tripo failed' } as const

/** Answers each call with the next status. The last one repeats. */
function fakeFetch(statuses: number[]) {
  const calls: number[] = []
  const fetchFn = (async () => {
    const status = statuses[Math.min(calls.length, statuses.length - 1)]
    calls.push(status)
    if (status === 0) throw new TypeError('fetch failed')
    return new Response(JSON.stringify({ data: { balance: 500 } }), { status })
  }) as typeof fetch
  return { calls, options: { fetchFn, wait: async () => {} } }
}

test.group('retry a failed run', () => {
  const settings = { ...MOCK_SETTINGS, prompt: { text: 'red armor' } }
  const states = { image: done, prompt: done, editImage: done, generate: failed }

  test('continues from the failed step and charges only what is left', ({ assert }) => {
    const finishedSteps = getFinishedSteps(states, STAGE.SHAPE)
    const request = { stage: STAGE.SHAPE, links: MOCK_LINKS, settings, finishedSteps }
    assert.deepEqual(
      planRun(request).steps.map((step) => step.kind),
      ['generate', 'shapePreview']
    )
    assert.deepEqual(
      priceRun(request).map((line) => line.cents),
      [20]
    )
  })

  test('a run that did not fail starts from the beginning', ({ assert }) => {
    assert.isEmpty(getFinishedSteps({ image: done, shapePreview: done }, STAGE.SHAPE))
    assert.isFalse(hasFailed(states, STAGE.RIG))
  })

  test('an edit after a failure starts from the beginning', ({ assert }) => {
    assert.isFalse(hasFailed(clearStepsOf(states, STAGE.SHAPE), STAGE.SHAPE))
  })
})

test.group('retry a balance request', () => {
  test('tries again after a network, rate limit or server error', async ({ assert }) => {
    const { calls, options } = fakeFetch([0, 429, 200])
    assert.equal(await fetchBalanceCents('key', options), 500)
    assert.lengthOf(calls, 3)
  })

  test('stops after three tries', async ({ assert }) => {
    const { calls, options } = fakeFetch([503])
    await assert.rejects(() => fetchBalanceCents('key', options), /HTTP 503/)
    assert.lengthOf(calls, 3)
  })

  test('does not repeat a request that cannot succeed', async ({ assert }) => {
    const { calls, options } = fakeFetch([401])
    await assert.rejects(() => fetchBalanceCents('key', options), /HTTP 401/)
    assert.lengthOf(calls, 1)
  })
})
