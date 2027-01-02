/** Free clips from the Quaternius Universal Animation Library (CC0), played on a Tripo rig. */
export interface ClipOption {
  /** The animation name inside the clips file. */
  id: string
  label: string
}

export const CLIPS: ClipOption[] = [
  { id: 'Jog_Fwd_Loop', label: 'Jog' },
  { id: 'Sprint_Loop', label: 'Run' },
]

/** The files that the preview loads. Mock data, until real results are saved on the server. */
export const SAMPLE_MODEL_URLS = {
  rig: '/models/sample-rigged.glb',
  clips: '/models/sample-clips.glb',
}

/** Both skeletons face +X. The viewer turns the character a quarter way towards the camera. */
export const DISPLAY_YAW = -Math.PI / 4

export const RIG_HIP_BONE = 'J_Bip_C_Hips'
export const CLIP_HIP_BONE = 'DEF-hips'

const SIDES = [
  { rig: 'L', clip: 'L' },
  { rig: 'R', clip: 'R' },
]

const CENTER_BONES: Record<string, string> = {
  J_Bip_C_Hips: 'DEF-hips',
  J_Bip_C_Spine: 'DEF-spine.001',
  J_Bip_C_Chest: 'DEF-spine.002',
  J_Bip_C_UpperChest: 'DEF-spine.003',
  J_Bip_C_Neck: 'DEF-neck',
  J_Bip_C_Head: 'DEF-head',
}

/** Rig name part and clip name part for each bone that exists once on each side. */
const SIDE_BONES: [string, string][] = [
  ['Shoulder', 'shoulder'],
  ['UpperArm', 'upper_arm'],
  ['LowerArm', 'forearm'],
  ['Hand', 'hand'],
  ['UpperLeg', 'thigh'],
  ['LowerLeg', 'shin'],
  ['Foot', 'foot'],
  ['ToeBase', 'toe'],
]

const FINGERS: [string, string][] = [
  ['Thumb', 'thumb'],
  ['Index', 'f_index'],
  ['Middle', 'f_middle'],
  ['Ring', 'f_ring'],
  ['Little', 'f_pinky'],
]
const FINGER_JOINTS = [1, 2, 3]

function createSideEntries(side: { rig: string; clip: string }): [string, string][] {
  const bones = SIDE_BONES.map(([rig, clip]): [string, string] => [
    `J_Bip_${side.rig}_${rig}`,
    `DEF-${clip}.${side.clip}`,
  ])
  const fingers = FINGERS.flatMap(([rig, clip]) =>
    FINGER_JOINTS.map((joint): [string, string] => [
      `J_Bip_${side.rig}_${rig}${joint}`,
      `DEF-${clip}.0${joint}.${side.clip}`,
    ])
  )
  return [...bones, ...fingers]
}

/** Rig bone name to clip bone name. The format that three.js calls `names`. */
export const RIG_BONE_TO_CLIP_BONE: Record<string, string> = {
  ...CENTER_BONES,
  ...Object.fromEntries(SIDES.flatMap(createSideEntries)),
}

/** Returns the wanted names that are not in the available names. */
export function findMissingBones(wanted: string[], available: string[]): string[] {
  const availableSet = new Set(available)
  return wanted.filter((name) => !availableSet.has(name))
}
