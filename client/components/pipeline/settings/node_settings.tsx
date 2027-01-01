import type { ComponentType } from 'react'
import { AnimateSettings } from '~/components/pipeline/settings/animate_settings'
import { GenerateSettings } from '~/components/pipeline/settings/generate_settings'
import { ImageSettings } from '~/components/pipeline/settings/image_settings'
import { PreviewSettings } from '~/components/pipeline/settings/preview_settings'
import { PromptSettings } from '~/components/pipeline/settings/prompt_settings'
import type { NodeKind } from '~/lib/pipeline'

function EditImageSettings() {
  return <p className="node-hint">Applies the prompt to the image. Skipped without a prompt.</p>
}

function RigCheckSettings() {
  return <p className="node-hint">Free. Checks that the model can be rigged.</p>
}

function RigSettings() {
  return <p className="node-hint">Adds a skeleton to the model.</p>
}

export const NODE_SETTINGS: Record<NodeKind, ComponentType> = {
  image: ImageSettings,
  prompt: PromptSettings,
  editImage: EditImageSettings,
  generate: GenerateSettings,
  rigCheck: RigCheckSettings,
  rig: RigSettings,
  animate: AnimateSettings,
  preview: PreviewSettings,
}
