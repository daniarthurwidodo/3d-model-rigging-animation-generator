import type { Link, PipelineSettings } from '../../inertia/lib/pipeline.js'

export const MOCK_SETTINGS: PipelineSettings = {
  image: { url: '/sample.svg', name: 'Sample' },
  prompt: { text: '' },
  generate: { modelVersion: 'H3.1', faceLimit: 50_000 },
  modelSource: { modelId: 'sample-model' },
  rigSource: { modelId: 'sample-rigged' },
  animate: { presets: ['walk'] },
}

export const SHAPE_LINKS: Link[] = [
  { source: 'image', target: 'editImage', targetHandle: 'image' },
  { source: 'prompt', target: 'editImage', targetHandle: 'text' },
  { source: 'editImage', target: 'generate', targetHandle: 'source' },
  { source: 'generate', target: 'shapePreview', targetHandle: 'model' },
]

export const TEXTURE_LINKS: Link[] = [
  { source: 'shapePreview', target: 'texture', targetHandle: 'model' },
  { source: 'texture', target: 'modelPreview', targetHandle: 'model' },
]

export const RIG_LINKS: Link[] = [
  { source: 'modelSource', target: 'rigCheck', targetHandle: 'model' },
  { source: 'rigCheck', target: 'rig', targetHandle: 'model' },
  { source: 'rig', target: 'rigPreview', targetHandle: 'model' },
]

export const ANIMATION_LINKS: Link[] = [
  { source: 'rigSource', target: 'animate', targetHandle: 'model' },
  { source: 'animate', target: 'animationPreview', targetHandle: 'model' },
]

export const MOCK_LINKS: Link[] = [
  ...SHAPE_LINKS,
  ...TEXTURE_LINKS,
  ...RIG_LINKS,
  ...ANIMATION_LINKS,
]
