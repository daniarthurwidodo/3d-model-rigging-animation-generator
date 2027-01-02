import type { AnimationClip, Object3D, SkinnedMesh } from 'three'
import { Matrix4, PropertyBinding, Vector3 } from 'three'
import { retargetClip } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { CLIPS, CLIP_HIP_BONE, RIG_BONE_TO_CLIP_BONE, RIG_HIP_BONE } from '~/lib/animation_retarget'

export interface RetargetedModel {
  scene: Object3D
  mesh: SkinnedMesh
  /** The clips for the rig, by clip id. */
  clips: Record<string, AnimationClip>
}

function findSkinnedMesh(root: Object3D, fileLabel: string): SkinnedMesh {
  let found: SkinnedMesh | undefined
  root.traverse((object) => {
    if (!found && (object as SkinnedMesh).isSkinnedMesh) found = object as SkinnedMesh
  })
  if (!found) throw new Error(`The ${fileLabel} file has no skeleton.`)
  return found
}

function measureHipHeight(mesh: SkinnedMesh, boneName: string): number {
  const bone = mesh.skeleton.getBoneByName(boneName)
  if (!bone) throw new Error(`The skeleton has no bone named ${boneName}.`)
  bone.updateWorldMatrix(true, false)
  const height = bone.getWorldPosition(new Vector3()).y
  if (height <= 0) throw new Error(`The bone ${boneName} is not above the ground.`)
  return height
}

/** three.js removes dots from node names when it loads a file, so `DEF-spine.001` becomes `DEF-spine001`. */
const LOADED_BONE_NAMES = Object.fromEntries(
  Object.entries(RIG_BONE_TO_CLIP_BONE).map(([rigName, clipName]) => [
    rigName,
    PropertyBinding.sanitizeNodeName(clipName),
  ])
)
const LOADED_HIP_BONE = PropertyBinding.sanitizeNodeName(CLIP_HIP_BONE)

function getWorldRotation(bone: Object3D): Matrix4 {
  return new Matrix4().extractRotation(bone.matrixWorld)
}

/**
 * three.js copies the world rotation of each clip bone to the rig bone. That is right only if both
 * skeletons rest in the same way, so each bone gets the turn between its two rest rotations.
 */
function createRestOffsets(mesh: SkinnedMesh, clipsMesh: SkinnedMesh): Record<string, Matrix4> {
  return Object.fromEntries(
    Object.entries(LOADED_BONE_NAMES).map(([rigName, clipName]) => {
      const rigBone = mesh.skeleton.getBoneByName(rigName)
      const clipBone = clipsMesh.skeleton.getBoneByName(clipName)
      if (!rigBone || !clipBone) throw new Error(`The bone ${rigName} or ${clipName} is missing.`)
      return [rigName, getWorldRotation(clipBone).invert().multiply(getWorldRotation(rigBone))]
    })
  )
}

function findClip(clips: AnimationClip[], id: string): AnimationClip {
  const clip = clips.find((candidate) => candidate.name === id)
  if (!clip) throw new Error(`The clips file has no animation named ${id}.`)
  return clip
}

/** Plays the clips of one skeleton on another. The hip height sets the size of the hip motion. */
export function retargetClips(
  rig: Object3D,
  clipsScene: Object3D,
  source: AnimationClip[]
): RetargetedModel {
  const mesh = findSkinnedMesh(rig, 'model')
  const clipsMesh = findSkinnedMesh(clipsScene, 'animation')
  rig.updateMatrixWorld(true)
  clipsScene.updateMatrixWorld(true)
  const scale = measureHipHeight(mesh, RIG_HIP_BONE) / measureHipHeight(clipsMesh, LOADED_HIP_BONE)
  const options = {
    names: LOADED_BONE_NAMES,
    hip: LOADED_HIP_BONE,
    scale,
    localOffsets: createRestOffsets(mesh, clipsMesh),
  }
  const clips = Object.fromEntries(
    CLIPS.map(({ id }) => [id, retargetClip(mesh, clipsMesh, findClip(source, id), options)])
  )
  // Retargeting leaves the skeleton in the last sampled pose.
  mesh.skeleton.pose()
  return { scene: rig, mesh, clips }
}
