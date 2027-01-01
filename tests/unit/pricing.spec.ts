import { test } from '@japa/runner'
import { priceRun } from '#modules/estimates/pricing_service'
import { fetchBalanceCents } from '#modules/tripo/index'
import { STAGE } from '../../inertia/lib/pipeline.js'
import { MOCK_LINKS, MOCK_SETTINGS } from './fixtures.js'

const REQUEST = { stage: STAGE.SHAPE, links: MOCK_LINKS, settings: MOCK_SETTINGS }

function totalCents(request: Parameters<typeof priceRun>[0]): number {
  return priceRun(request).reduce((sum, line) => sum + line.cents, 0)
}

test.group('priceRun', () => {
  test('prices each stage on its own', ({ assert }) => {
    assert.equal(totalCents(REQUEST), 20)
    assert.equal(totalCents({ ...REQUEST, stage: STAGE.TEXTURE }), 10)
    assert.equal(totalCents({ ...REQUEST, stage: STAGE.RIG }), 25)
    assert.equal(totalCents({ ...REQUEST, stage: STAGE.ANIMATION }), 10)
  })

  test('adds the image edit only with a prompt, and uses the model price', ({ assert }) => {
    const settings = {
      ...MOCK_SETTINGS,
      prompt: { text: 'red armor' },
      generate: { ...MOCK_SETTINGS.generate, modelVersion: 'H3.5' as const },
    }
    assert.equal(totalCents({ ...REQUEST, settings }), 35)
  })

  test('prices every animation', ({ assert }) => {
    const settings = { ...MOCK_SETTINGS, animate: { presets: ['walk', 'run', 'slash'] } }
    assert.equal(totalCents({ stage: STAGE.ANIMATION, links: MOCK_LINKS, settings }), 30)
  })

  test('uses the text price without an image', ({ assert }) => {
    const links = [
      { source: 'prompt', target: 'generate', targetHandle: 'source' },
      { source: 'generate', target: 'shapePreview', targetHandle: 'model' },
    ]
    const settings = { ...MOCK_SETTINGS, prompt: { text: 'a knight' } }
    assert.equal(totalCents({ stage: STAGE.SHAPE, links, settings }), 10)
  })
})

test.group('fetchBalanceCents', () => {
  const respond = (body: unknown, status = 200) => ({
    fetchFn: (async () => new Response(JSON.stringify(body), { status })) as typeof fetch,
  })

  test('reads credits as whole cents', async ({ assert }) => {
    assert.equal(await fetchBalanceCents('key', respond({ data: { balance: 123.75 } })), 123)
  })

  test('rejects an HTTP error and a malformed body', async ({ assert }) => {
    await assert.rejects(() => fetchBalanceCents('key', respond({}, 401)), /HTTP 401/)
    await assert.rejects(() => fetchBalanceCents('key', respond({ data: {} })), /no valid balance/)
  })
})
