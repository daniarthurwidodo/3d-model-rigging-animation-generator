import { readFileSync } from 'node:fs'
import { test } from '@japa/runner'
import {
  CLIP_HIP_BONE,
  CLIPS,
  RIG_BONE_TO_CLIP_BONE,
  RIG_HIP_BONE,
  findMissingBones,
} from '../../inertia/lib/animation_retarget.js'

const GLB_JSON_OFFSET = 20
const GLB_LENGTH_OFFSET = 12

interface GlbJson {
  nodes: { name: string }[]
  animations?: { name: string }[]
}

function readGlbJson(fileName: string): GlbJson {
  const bytes = readFileSync(new URL(`../../public/models/${fileName}`, import.meta.url))
  const jsonLength = bytes.readUInt32LE(GLB_LENGTH_OFFSET)
  return JSON.parse(bytes.subarray(GLB_JSON_OFFSET, GLB_JSON_OFFSET + jsonLength).toString())
}

const rig = readGlbJson('sample-rigged.glb')
const clips = readGlbJson('sample-clips.glb')
const nodeNames = (glb: GlbJson) => glb.nodes.map((node) => node.name)

test.group('animation retarget map', () => {
  test('every mapped rig bone exists in the rigged sample', ({ assert }) => {
    const missing = findMissingBones(Object.keys(RIG_BONE_TO_CLIP_BONE), nodeNames(rig))
    assert.deepEqual(missing, [])
  })

  test('every mapped clip bone exists in the clips sample', ({ assert }) => {
    const missing = findMissingBones(Object.values(RIG_BONE_TO_CLIP_BONE), nodeNames(clips))
    assert.deepEqual(missing, [])
  })

  test('the hip bones are mapped to each other', ({ assert }) => {
    assert.equal(RIG_BONE_TO_CLIP_BONE[RIG_HIP_BONE], CLIP_HIP_BONE)
  })

  test('every clip exists in the clips sample', ({ assert }) => {
    const animationNames = (clips.animations ?? []).map((animation) => animation.name)
    assert.deepEqual(
      findMissingBones(
        CLIPS.map((clip) => clip.id),
        animationNames
      ),
      []
    )
  })

  test('each clip has a label for the picker', ({ assert }) => {
    for (const clip of CLIPS) assert.isNotEmpty(clip.label)
  })

  test('findMissingBones lists the names that are absent', ({ assert }) => {
    assert.deepEqual(findMissingBones(['a', 'b', 'c'], ['b']), ['a', 'c'])
  })
})
