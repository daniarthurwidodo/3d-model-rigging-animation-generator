import { test } from '@japa/runner'
import {
  clearStagesFrom,
  clearStepsOf,
  findMissingResult,
  type NodeStates,
} from '../../inertia/lib/node_states.js'
import { STAGE } from '../../inertia/lib/pipeline.js'

const done = { status: 'done' } as const
const error = { status: 'error', message: 'Fix this' } as const

test.group('node states', () => {
  test('a new run clears its own stage and the later stages', ({ assert }) => {
    const states: NodeStates = { modelPreview: done, rig: done, rigPreview: done, animate: done }
    assert.deepEqual(clearStagesFrom(states, STAGE.RIG), { modelPreview: done })
  })

  test('an edit keeps the finished result and the other stages', ({ assert }) => {
    const states: NodeStates = { generate: done, modelPreview: done, rig: done }
    assert.deepEqual(clearStepsOf(states, STAGE.MODEL), { modelPreview: done, rig: done })
  })

  test('an edit clears an error on the result node', ({ assert }) => {
    assert.deepEqual(clearStepsOf({ modelPreview: error }, STAGE.MODEL), {})
  })

  test('a stage needs the finished result of the stage before it', ({ assert }) => {
    assert.isNull(findMissingResult({}, STAGE.MODEL))
    assert.equal(findMissingResult({}, STAGE.RIG)?.kind, 'modelSource')
    assert.equal(findMissingResult({ modelPreview: done }, STAGE.ANIMATION)?.kind, 'rigSource')
    assert.isNull(findMissingResult({ modelPreview: done }, STAGE.RIG))
  })
})
