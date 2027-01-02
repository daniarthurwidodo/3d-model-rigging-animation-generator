import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Button, Select, Switch } from 'antd'
import { RiPlayFill, RiStopFill } from '@remixicon/react'
import { PreviewScene } from '~/components/preview/preview_scene'
import { ErrorMessage } from '~/components/ui/error_message'
import { Field } from '~/components/ui/field'
import { ICON_SIZE } from '~/components/ui/icon_size'
import { LOAD_STATUS, usePreviewAssets } from '~/hooks/use_preview_assets'
import { usePreviewControls } from '~/hooks/use_preview_controls'
import { CLIPS } from '~/lib/animation_retarget'

const CAMERA = { position: [0, 0.55, 2] as [number, number, number], fov: 35 }
const ORBIT_TARGET: [number, number, number] = [0, 0.5, 0]
const LIGHT_POSITION: [number, number, number] = [2, 3, 3]
const AMBIENT_INTENSITY = 1.6
const KEY_LIGHT_INTENSITY = 2

export function ModelPreview() {
  const assets = usePreviewAssets()
  const controls = usePreviewControls()

  if (assets.status === LOAD_STATUS.FAILED) return <ErrorMessage message={assets.message} />
  if (assets.status === LOAD_STATUS.LOADING)
    return <div className="preview-box">Loading the 3D preview…</div>

  return (
    <div className="model-preview">
      <div
        className="model-preview-canvas"
        role="img"
        aria-label="3D preview of the character. Drag to rotate."
      >
        <Canvas camera={CAMERA}>
          <ambientLight intensity={AMBIENT_INTENSITY} />
          <directionalLight position={LIGHT_POSITION} intensity={KEY_LIGHT_INTENSITY} />
          <PreviewScene
            model={assets.model}
            activeClipId={controls.activeClipId}
            isSkeletonVisible={controls.isSkeletonVisible}
          />
          <OrbitControls target={ORBIT_TARGET} enablePan={false} />
        </Canvas>
      </div>
      <div className="model-preview-controls">
        <Field label="Animation" htmlFor="preview-clip">
          <div className="model-preview-clip">
            <Select
              id="preview-clip"
              variant="filled"
              options={CLIPS.map((clip) => ({ value: clip.id, label: clip.label }))}
              value={controls.clipId}
              onChange={controls.selectClip}
            />
            <Button
              icon={
                controls.isPlaying ? (
                  <RiStopFill size={ICON_SIZE} />
                ) : (
                  <RiPlayFill size={ICON_SIZE} />
                )
              }
              onClick={controls.togglePlaying}
            >
              {controls.isPlaying ? 'Stop' : 'Play'}
            </Button>
          </div>
        </Field>
        <label className="model-preview-switch">
          <Switch
            size="small"
            checked={controls.isSkeletonVisible}
            onChange={controls.setIsSkeletonVisible}
          />
          Show skeleton
        </label>
      </div>
    </div>
  )
}
