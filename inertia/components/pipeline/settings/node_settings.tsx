import type { ComponentType } from 'react'
import { AnimateSettings } from '~/components/pipeline/settings/animate_settings'
import { GenerateSettings } from '~/components/pipeline/settings/generate_settings'
import { ImageSettings } from '~/components/pipeline/settings/image_settings'
import { PreviewSettings } from '~/components/pipeline/settings/preview_settings'
import { PromptSettings } from '~/components/pipeline/settings/prompt_settings'
import { ModelSourceSettings } from '~/components/pipeline/settings/model_source_settings'
import { RigSourceSettings } from '~/components/pipeline/settings/rig_source_settings'
import type { NodeKind } from '~/lib/pipeline'

function EditImageSettings() {
  return <p className="node-hint">Applies the prompt. Skipped if empty.</p>
}

function TextureSettings() {
  return <p className="node-hint">Adds color and materials to the shape.</p>
}

function RigCheckSettings() {
  return <p className="node-hint">Checks that the model can be rigged.</p>
}

function RigSettings() {
  return <p className="node-hint">Adds a skeleton.</p>
}

export const NODE_SETTINGS: Record<NodeKind, ComponentType<{ kind: NodeKind }>> = {
  image: ImageSettings,
  prompt: PromptSettings,
  editImage: EditImageSettings,
  generate: GenerateSettings,
  shapePreview: PreviewSettings,
  texture: TextureSettings,
  modelPreview: PreviewSettings,
  modelSource: ModelSourceSettings,
  rigCheck: RigCheckSettings,
  rig: RigSettings,
  rigPreview: PreviewSettings,
  rigSource: RigSourceSettings,
  animate: AnimateSettings,
  animationPreview: PreviewSettings,
}
