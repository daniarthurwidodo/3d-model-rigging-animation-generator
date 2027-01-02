import { useState } from 'react'
import { CLIPS } from '~/lib/animation_retarget'

/** State of the controls. The scene plays `activeClipId`, and plays nothing when it is null. */
export function usePreviewControls() {
  const [clipId, setClipId] = useState(CLIPS[0].id)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isSkeletonVisible, setIsSkeletonVisible] = useState(false)

  return {
    clipId,
    isPlaying,
    isSkeletonVisible,
    activeClipId: isPlaying ? clipId : null,
    selectClip: setClipId,
    togglePlaying: () => setIsPlaying((current) => !current),
    setIsSkeletonVisible,
  }
}
