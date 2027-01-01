import { test } from '@japa/runner'
import { canConnect, planRun, type Link, type PipelineSettings } from '../../client/lib/pipeline.js'

const SETTINGS: PipelineSettings = {
  image: { url: '/sample.svg', name: 'Sample' },
  prompt: { text: '' },
  generate: { modelVersion: 'H3.1', faceLimit: 50_000 },
  animate: { presets: ['walk'] },
}

const LINKS: Link[] = [
  { source: 'image', target: 'editImage', targetHandle: 'image' },
  { source: 'prompt', target: 'editImage', targetHandle: 'text' },
  { source: 'editImage', target: 'generate', targetHandle: 'source' },
  { source: 'generate', target: 'rigCheck', targetHandle: 'model' },
  { source: 'rigCheck', target: 'rig', targetHandle: 'model' },
  { source: 'rig', target: 'animate', targetHandle: 'model' },
  { source: 'animate', target: 'preview', targetHandle: 'model' },
]

test.group('canConnect', () => {
  test('accepts every link of the default flow', ({ assert }) => {
    LINKS.forEach((link, index) => assert.isTrue(canConnect(link, LINKS.slice(0, index))))
  })

  test('rejects a wrong type, a taken port, a loop and an unknown node', ({ assert }) => {
    const generateToRig = { source: 'generate', target: 'rig', targetHandle: 'model' }
    const promptToGenerate = { source: 'prompt', target: 'generate', targetHandle: 'source' }
    const editToItself = { source: 'editImage', target: 'editImage', targetHandle: 'image' }
    assert.isFalse(canConnect(generateToRig, []))
    assert.isFalse(canConnect(promptToGenerate, LINKS))
    assert.isFalse(canConnect(editToItself, []))
    assert.isFalse(canConnect({ ...generateToRig, source: 'toString' }, []))
  })
})

test.group('planRun', () => {
  test('skips image editing without a prompt', ({ assert }) => {
    const { steps, problems } = planRun(LINKS, SETTINGS)
    assert.isEmpty(problems)
    const skipped = steps.filter((step) => step.isSkipped).map((step) => step.kind)
    assert.sameMembers(skipped, ['prompt', 'editImage'])
  })

  test('runs inputs before the nodes that use them', ({ assert }) => {
    const { steps } = planRun(LINKS, { ...SETTINGS, prompt: { text: 'red armor' } })
    assert.isTrue(steps.every((step) => !step.isSkipped))
    const order = steps.map((step) => step.kind as string)
    LINKS.forEach((link) => assert.isBelow(order.indexOf(link.source), order.indexOf(link.target)))
  })

  test('reports missing links and invalid settings', ({ assert }) => {
    const settings = {
      ...SETTINGS,
      generate: { ...SETTINGS.generate, faceLimit: 100_001 },
      animate: { presets: [] },
    }
    const links = LINKS.filter((link) => link.source !== 'image')
    const kinds = planRun(links, settings).problems.map((problem) => problem.kind)
    assert.sameMembers(kinds, ['editImage', 'generate', 'animate'])
  })

  test('requires text when the prompt is the only source', ({ assert }) => {
    const links = [
      { source: 'prompt', target: 'generate', targetHandle: 'source' },
      { source: 'generate', target: 'preview', targetHandle: 'model' },
    ]
    assert.deepEqual(
      planRun(links, SETTINGS).problems.map((problem) => problem.kind),
      ['prompt']
    )
    assert.isEmpty(planRun(links, { ...SETTINGS, prompt: { text: 'a knight' } }).problems)
  })
})
