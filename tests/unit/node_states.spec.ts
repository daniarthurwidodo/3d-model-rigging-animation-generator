import { test } from '@japa/runner'
import {
  clearStagesFrom,
  clearStepsOf,
  findMissingResult,
  getTabActions,
  isTabDone,
  type NodeStates,
} from '../../inertia/lib/node_states.js'
import { STAGE, TAB } from '../../inertia/lib/pipeline.js'

const done = { status: 'done' } as const
const error = { status: 'error', message: 'Fix this' } as const

test.group('node states', () => {
  test('a new run does not clear the results of other tabs', ({ assert }) => {
    const states: NodeStates = { modelPreview: done, rig: done, rigPreview: done, animate: done }
    assert.deepEqual(clearStagesFrom(states, STAGE.RIG), { modelPreview: done, animate: done })
    assert.deepEqual(clearStagesFrom({ rigPreview: done }, STAGE.SHAPE), { rigPreview: done })
  })

  test('a new shape clears the texture that was made from the old shape', ({ assert }) => {
    const states: NodeStates = { shapePreview: done, texture: done, modelPreview: done }
    assert.deepEqual(clearStagesFrom(states, STAGE.SHAPE), {})
    assert.deepEqual(clearStagesFrom(states, STAGE.TEXTURE), { shapePreview: done })
  })

  test('an edit keeps the finished result and the other stages', ({ assert }) => {
    const states: NodeStates = { generate: done, shapePreview: done, texture: done }
    assert.deepEqual(clearStepsOf(states, STAGE.SHAPE), { shapePreview: done, texture: done })
  })

  test('an edit clears an error on the result node', ({ assert }) => {
    assert.deepEqual(clearStepsOf({ shapePreview: error }, STAGE.SHAPE), {})
  })

  test('only the texture waits for an earlier result', ({ assert }) => {
    assert.isNull(findMissingResult({}, STAGE.SHAPE))
    assert.equal(findMissingResult({}, STAGE.TEXTURE)?.kind, 'texture')
    assert.isNull(findMissingResult({ shapePreview: done }, STAGE.TEXTURE))
    assert.isNull(findMissingResult({}, STAGE.RIG))
    assert.isNull(findMissingResult({}, STAGE.ANIMATION))
  })

  test('the model tab offers texture only after the shape is finished', ({ assert }) => {
    assert.deepEqual(getTabActions({}, TAB.MODEL), { next: STAGE.SHAPE, repeat: [] })
    const withShape = getTabActions({ shapePreview: done }, TAB.MODEL)
    assert.deepEqual(withShape, { next: STAGE.TEXTURE, repeat: [STAGE.SHAPE] })
    const withTexture = getTabActions({ shapePreview: done, modelPreview: done }, TAB.MODEL)
    assert.deepEqual(withTexture, { next: STAGE.TEXTURE, repeat: [STAGE.SHAPE] })
  })

  test('a tab is done when all its stages have a result', ({ assert }) => {
    assert.isFalse(isTabDone({}, TAB.MODEL))
    assert.isFalse(isTabDone({ shapePreview: done }, TAB.MODEL))
    assert.isTrue(isTabDone({ shapePreview: done, modelPreview: done }, TAB.MODEL))
  })

  test('the preview tab has no stages, so it has no actions and is never done', ({ assert }) => {
    assert.throws(() => getTabActions({}, TAB.PREVIEW), /no stages/)
    assert.isFalse(isTabDone({ shapePreview: done, modelPreview: done }, TAB.PREVIEW))
  })
})
