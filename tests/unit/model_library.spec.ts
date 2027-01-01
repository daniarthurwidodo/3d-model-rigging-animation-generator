import { test } from '@japa/runner'
import {
  createResult,
  createUpload,
  findModelFileProblem,
  MODEL_TYPE,
  SAMPLE_MODELS,
} from '../../inertia/lib/model_library.js'
import { STAGE } from '../../inertia/lib/pipeline.js'
import { MOCK_SETTINGS } from './fixtures.js'

const MEGABYTE = 1024 * 1024

test.group('model library', () => {
  test('a finished texture makes a model, and a finished rig makes a rigged model', ({
    assert,
  }) => {
    const run = { models: SAMPLE_MODELS, settings: MOCK_SETTINGS }
    const model = createResult({ ...run, stage: STAGE.TEXTURE })
    const rigged = createResult({ ...run, stage: STAGE.RIG })
    assert.equal(model?.type, MODEL_TYPE.MODEL)
    assert.equal(rigged?.type, MODEL_TYPE.RIGGED)
    assert.equal(rigged?.name, 'Sample character, rigged')
  })

  test('a shape or an animation adds nothing to the library', ({ assert }) => {
    const run = { models: SAMPLE_MODELS, settings: MOCK_SETTINGS }
    assert.isNull(createResult({ ...run, stage: STAGE.SHAPE }))
    assert.isNull(createResult({ ...run, stage: STAGE.ANIMATION }))
  })

  test('two models with the same name have different ids', ({ assert }) => {
    const first = createUpload(SAMPLE_MODELS, 'orc.glb')
    const second = createUpload([...SAMPLE_MODELS, first], 'orc.glb')
    assert.notEqual(first.id, second.id)
    assert.equal(first.type, MODEL_TYPE.MODEL)
  })

  test('accepts the file types and size that Tripo can rig', ({ assert }) => {
    assert.isNull(findModelFileProblem({ name: 'Orc.GLB', size: 150 * MEGABYTE }))
    assert.isString(findModelFileProblem({ name: 'orc.blend', size: MEGABYTE }))
    assert.isString(findModelFileProblem({ name: 'glb', size: MEGABYTE }))
    assert.isString(findModelFileProblem({ name: 'orc.fbx', size: 150 * MEGABYTE + 1 }))
    assert.isString(findModelFileProblem({ name: 'orc.fbx', size: 0 }))
  })
})
