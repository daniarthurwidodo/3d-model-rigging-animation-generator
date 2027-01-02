import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { AnimationMixer, SkeletonHelper, type LineBasicMaterial } from 'three'
import { DISPLAY_YAW } from '~/lib/animation_retarget'
import type { RetargetedModel } from '~/lib/retarget_clips'

interface PreviewSceneProps {
  model: RetargetedModel
  activeClipId: string | null
  isSkeletonVisible: boolean
}

export function PreviewScene({ model, activeClipId, isSkeletonVisible }: PreviewSceneProps) {
  const { scene, mesh, clips } = model
  const mixer = useMemo(() => new AnimationMixer(mesh), [mesh])
  const skeletonHelper = useMemo(() => {
    const helper = new SkeletonHelper(scene)
    // Draw the bones on top of the mesh, so that they stay visible.
    ;(helper.material as LineBasicMaterial).depthTest = false
    helper.renderOrder = 1
    return helper
  }, [scene])

  useFrame((_, delta) => mixer.update(delta))

  useEffect(() => {
    skeletonHelper.visible = isSkeletonVisible
  }, [skeletonHelper, isSkeletonVisible])

  useEffect(() => {
    const clip = activeClipId ? clips[activeClipId] : undefined
    if (!clip) return
    const action = mixer.clipAction(clip)
    action.play()
    return () => {
      action.stop()
      mesh.skeleton.pose()
    }
  }, [mixer, mesh, clips, activeClipId])

  return (
    <>
      <group rotation-y={DISPLAY_YAW}>
        <primitive object={scene} />
        <primitive object={skeletonHelper} />
      </group>
    </>
  )
}
