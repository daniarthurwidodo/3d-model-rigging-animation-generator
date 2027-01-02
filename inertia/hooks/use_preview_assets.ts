import { useEffect, useState } from 'react'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { SAMPLE_MODEL_URLS } from '~/lib/animation_retarget'
import { retargetClips, type RetargetedModel } from '~/lib/retarget_clips'

export const LOAD_STATUS = { LOADING: 'loading', READY: 'ready', FAILED: 'failed' } as const

export type PreviewAssets =
  | { status: typeof LOAD_STATUS.LOADING }
  | { status: typeof LOAD_STATUS.FAILED; message: string }
  | { status: typeof LOAD_STATUS.READY; model: RetargetedModel }

const LOADING: PreviewAssets = { status: LOAD_STATUS.LOADING }
const FAILED_MESSAGE = 'The 3D preview could not be loaded.'

async function loadModel(): Promise<RetargetedModel> {
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  const [rig, clips] = await Promise.all([
    loader.loadAsync(SAMPLE_MODEL_URLS.rig),
    loader.loadAsync(SAMPLE_MODEL_URLS.clips),
  ])
  return retargetClips(rig.scene, clips.scene, clips.animations)
}

export function usePreviewAssets(): PreviewAssets {
  const [assets, setAssets] = useState<PreviewAssets>(LOADING)

  useEffect(() => {
    let isCancelled = false
    const load = async () => {
      try {
        const model = await loadModel()
        if (!isCancelled) setAssets({ status: LOAD_STATUS.READY, model })
      } catch {
        // The cause is not shown, because a parser message does not help the user.
        if (!isCancelled) setAssets({ status: LOAD_STATUS.FAILED, message: FAILED_MESSAGE })
      }
    }
    void load()
    return () => {
      isCancelled = true
    }
  }, [])

  return assets
}
