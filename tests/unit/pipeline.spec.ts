import { test } from '@japa/runner'
import {
  canConnect,
  getTabStages,
  planRun,
  STAGE,
  TAB,
  TAB_ORDER,
  TAB_TITLES,
} from '../../inertia/lib/pipeline.js'
import { MOCK_LINKS, MOCK_SETTINGS, SHAPE_LINKS } from './fixtures.js'

const SHAPE_REQUEST = { stage: STAGE.SHAPE, links: MOCK_LINKS, settings: MOCK_SETTINGS }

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

  test('allows only the result of a stage to link to the next stage', ({ assert }) => {
    const generateToRigCheck = { source: 'generate', target: 'rigCheck', targetHandle: 'model' }
    const generateToTexture = { source: 'generate', target: 'texture', targetHandle: 'model' }
    assert.isFalse(canConnect(generateToRigCheck, []))
    assert.isFalse(canConnect(generateToTexture, []))
    assert.isTrue(canConnect({ ...generateToTexture, source: 'shapePreview' }, []))
  })
})

test.group('planRun', () => {
  test('runs only the nodes of the chosen stage', ({ assert }) => {
    const kinds = (stage: (typeof STAGE)[keyof typeof STAGE]) =>
      planRun({ ...SHAPE_REQUEST, stage }).steps.map((step) => step.kind)
    assert.notInclude(kinds(STAGE.SHAPE), 'texture')
    assert.deepEqual(kinds(STAGE.TEXTURE), ['texture', 'modelPreview'])
    assert.deepEqual(kinds(STAGE.RIG), ['modelSource', 'rigCheck', 'rig', 'rigPreview'])
    assert.deepEqual(kinds(STAGE.ANIMATION), ['rigSource', 'animate', 'animationPreview'])
  })

  test('skips image editing without a prompt', ({ assert }) => {
    const { steps, problems } = planRun(SHAPE_REQUEST)
    assert.isEmpty(problems)
    const skipped = steps.filter((step) => step.isSkipped).map((step) => step.kind)
    assert.sameMembers(skipped, ['prompt', 'editImage'])
  })

  test('runs inputs before the nodes that use them', ({ assert }) => {
    const settings = { ...MOCK_SETTINGS, prompt: { text: 'red armor' } }
    const { steps } = planRun({ ...SHAPE_REQUEST, settings })
    assert.isTrue(steps.every((step) => !step.isSkipped))
    const order = steps.map((step) => step.kind as string)
    SHAPE_LINKS.forEach((link) =>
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
    assert.sameMembers(kinds(STAGE.SHAPE), ['editImage', 'generate'])
    assert.isEmpty(kinds(STAGE.RIG))
    assert.deepEqual(kinds(STAGE.ANIMATION), ['animate'])
  })

  test('requires text when the prompt is the only source', ({ assert }) => {
    const links = [
      { source: 'prompt', target: 'generate', targetHandle: 'source' },
      { source: 'generate', target: 'shapePreview', targetHandle: 'model' },
    ]
    const request = { ...SHAPE_REQUEST, links }
    const settings = { ...MOCK_SETTINGS, prompt: { text: 'a knight' } }
    assert.deepEqual(
      planRun(request).problems.map((problem) => problem.kind),
      ['prompt']
    )
    assert.isEmpty(planRun({ ...request, settings }).problems)
  })

  test('rig and animation need a chosen model, but no earlier run', ({ assert }) => {
    const none = { modelId: null }
    const settings = { ...MOCK_SETTINGS, modelSource: none, rigSource: none }
    const kinds = (stage: (typeof STAGE)[keyof typeof STAGE], chosen = MOCK_SETTINGS) =>
      planRun({ stage, links: MOCK_LINKS, settings: chosen }).problems.map(({ kind }) => kind)
    assert.deepEqual(kinds(STAGE.RIG, settings), ['modelSource'])
    assert.deepEqual(kinds(STAGE.ANIMATION, settings), ['rigSource'])
    assert.isEmpty(kinds(STAGE.RIG))
    assert.isEmpty(kinds(STAGE.ANIMATION))
  })
})

test.group('tabs', () => {
  test('the preview tab comes last and has a title', ({ assert }) => {
    assert.equal(TAB_ORDER[TAB_ORDER.length - 1], TAB.PREVIEW)
    assert.equal(TAB_TITLES[TAB.PREVIEW], 'Preview')
  })

  test('only the preview tab has no stages', ({ assert }) => {
    for (const tab of TAB_ORDER) {
      assert.equal(getTabStages(tab).length === 0, tab === TAB.PREVIEW)
    }
  })
})
