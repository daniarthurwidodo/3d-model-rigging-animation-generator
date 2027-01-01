import { test } from '@japa/runner'
import { canConnect, planRun, STAGE } from '../../inertia/lib/pipeline.js'
import { MOCK_LINKS, MOCK_SETTINGS, MODEL_LINKS } from './fixtures.js'

const MODEL_REQUEST = { stage: STAGE.MODEL, links: MOCK_LINKS, settings: MOCK_SETTINGS }

test.group('canConnect', () => {
  test('accepts every link of the default flows', ({ assert }) => {
    MOCK_LINKS.forEach((link, index) => assert.isTrue(canConnect(link, MOCK_LINKS.slice(0, index))))
  })

  test('rejects a wrong type, a taken port, a loop and an unknown node', ({ assert }) => {
    const sourceToRig = { source: 'modelSource', target: 'rig', targetHandle: 'model' }
    const promptToGenerate = { source: 'prompt', target: 'generate', targetHandle: 'source' }
    const editToItself = { source: 'editImage', target: 'editImage', targetHandle: 'image' }
    assert.isFalse(canConnect(sourceToRig, []))
    assert.isFalse(canConnect(promptToGenerate, MOCK_LINKS))
    assert.isFalse(canConnect(editToItself, []))
    assert.isFalse(canConnect({ ...sourceToRig, source: 'toString' }, []))
  })

  test('rejects a link between two stages', ({ assert }) => {
    const generateToRigCheck = { source: 'generate', target: 'rigCheck', targetHandle: 'model' }
    assert.isFalse(canConnect(generateToRigCheck, []))
  })
})

test.group('planRun', () => {
  test('runs only the nodes of the chosen stage', ({ assert }) => {
    const kinds = (stage: (typeof STAGE)[keyof typeof STAGE]) =>
      planRun({ ...MODEL_REQUEST, stage }).steps.map((step) => step.kind)
    assert.deepEqual(kinds(STAGE.RIG), ['modelSource', 'rigCheck', 'rig', 'rigPreview'])
    assert.deepEqual(kinds(STAGE.ANIMATION), ['rigSource', 'animate', 'animationPreview'])
  })

  test('skips image editing without a prompt', ({ assert }) => {
    const { steps, problems } = planRun(MODEL_REQUEST)
    assert.isEmpty(problems)
    const skipped = steps.filter((step) => step.isSkipped).map((step) => step.kind)
    assert.sameMembers(skipped, ['prompt', 'editImage'])
  })

  test('runs inputs before the nodes that use them', ({ assert }) => {
    const settings = { ...MOCK_SETTINGS, prompt: { text: 'red armor' } }
    const { steps } = planRun({ ...MODEL_REQUEST, settings })
    assert.isTrue(steps.every((step) => !step.isSkipped))
    const order = steps.map((step) => step.kind as string)
    MODEL_LINKS.forEach((link) =>
      assert.isBelow(order.indexOf(link.source), order.indexOf(link.target))
    )
  })

  test('reports missing links and invalid settings of the chosen stage only', ({ assert }) => {
    const settings = {
      ...MOCK_SETTINGS,
      generate: { ...MOCK_SETTINGS.generate, faceLimit: 100_001 },
      animate: { presets: [] },
    }
    const links = MOCK_LINKS.filter((link) => link.source !== 'image')
    const kinds = (stage: (typeof STAGE)[keyof typeof STAGE]) =>
      planRun({ stage, links, settings }).problems.map((problem) => problem.kind)
    assert.sameMembers(kinds(STAGE.MODEL), ['editImage', 'generate'])
    assert.isEmpty(kinds(STAGE.RIG))
    assert.deepEqual(kinds(STAGE.ANIMATION), ['animate'])
  })

  test('requires text when the prompt is the only source', ({ assert }) => {
    const links = [
      { source: 'prompt', target: 'generate', targetHandle: 'source' },
      { source: 'generate', target: 'modelPreview', targetHandle: 'model' },
    ]
    const request = { ...MODEL_REQUEST, links }
    const settings = { ...MOCK_SETTINGS, prompt: { text: 'a knight' } }
    assert.deepEqual(
      planRun(request).problems.map((problem) => problem.kind),
      ['prompt']
    )
    assert.isEmpty(planRun({ ...request, settings }).problems)
  })
})
