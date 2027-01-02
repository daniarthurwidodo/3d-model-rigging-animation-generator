/** A stage is one paid run with its own cost review. */
export const STAGE = {
  SHAPE: 'shape',
  TEXTURE: 'texture',
  RIG: 'rig',
  ANIMATION: 'animation',
} as const
export type Stage = (typeof STAGE)[keyof typeof STAGE]

/** From first to last. Later stages can use the results of earlier ones. */
export const STAGE_ORDER: Stage[] = [STAGE.SHAPE, STAGE.TEXTURE, STAGE.RIG, STAGE.ANIMATION]

export const TAB = {
  MODEL: 'model',
  RIG: 'rig',
  ANIMATION: 'animation',
  PREVIEW: 'preview',
} as const
export type Tab = (typeof TAB)[keyof typeof TAB]

/** The preview tab has no stages. It shows results and runs nothing. */
export const TAB_ORDER: Tab[] = [TAB.MODEL, TAB.RIG, TAB.ANIMATION, TAB.PREVIEW]

export const TAB_TITLES: Record<Tab, string> = {
  model: '3D model',
  rig: 'Rigging',
  animation: 'Animation',
  preview: 'Preview',
}

export const NODE_KIND = {
  IMAGE: 'image',
  PROMPT: 'prompt',
  EDIT_IMAGE: 'editImage',
  GENERATE: 'generate',
  SHAPE_PREVIEW: 'shapePreview',
  TEXTURE: 'texture',
  MODEL_PREVIEW: 'modelPreview',
  MODEL_SOURCE: 'modelSource',
  RIG_CHECK: 'rigCheck',
  RIG: 'rig',
  RIG_PREVIEW: 'rigPreview',
  RIG_SOURCE: 'rigSource',
  ANIMATE: 'animate',
  ANIMATION_PREVIEW: 'animationPreview',
} as const
export type NodeKind = (typeof NODE_KIND)[keyof typeof NODE_KIND]

export const DATA_TYPE = {
  IMAGE: 'image',
  TEXT: 'text',
  SHAPE: 'shape',
  MODEL: 'model',
  CHECKED_MODEL: 'checkedModel',
  RIGGED_MODEL: 'riggedModel',
  ANIMATED_MODEL: 'animatedModel',
} as const
export type DataType = (typeof DATA_TYPE)[keyof typeof DATA_TYPE]

export const PORT = {
  IMAGE: 'image',
  TEXT: 'text',
  SOURCE: 'source',
  MODEL: 'model',
  OUTPUT: 'output',
} as const

export const MODEL_VERSIONS = ['H3.1', 'H3.5'] as const
export type ModelVersion = (typeof MODEL_VERSIONS)[number]

export const ANIMATION_PRESETS = ['idle', 'walk', 'run', 'jump', 'slash', 'shoot', 'hurt', 'fall']

/** Tripo limits: auto rig rejects larger meshes, retarget takes 5 animations per call. */
export const MAX_FACES = 100_000
export const MAX_ANIMATIONS = 5
export const MAX_PROMPT_LENGTH = 1024

interface InputPort {
  id: string
  label: string
  accepts: DataType[]
  isRequired: boolean
}

interface NodeSpec {
  stage: Stage
  title: string
  inputs: InputPort[]
  output?: { label: string; type: DataType }
}

function modelInput(label: string, accepts: DataType): InputPort {
  return { id: PORT.MODEL, label, accepts: [accepts], isRequired: true }
}

export const NODE_SPECS: Record<NodeKind, NodeSpec> = {
  image: {
    stage: STAGE.SHAPE,
    title: 'Image',
    inputs: [],
    output: { label: 'Image', type: DATA_TYPE.IMAGE },
  },
  prompt: {
    stage: STAGE.SHAPE,
    title: 'Prompt (optional)',
    inputs: [],
    output: { label: 'Text', type: DATA_TYPE.TEXT },
  },
  editImage: {
    stage: STAGE.SHAPE,
    title: 'Edit image',
    inputs: [
      { id: PORT.IMAGE, label: 'Image', accepts: [DATA_TYPE.IMAGE], isRequired: true },
      { id: PORT.TEXT, label: 'Text', accepts: [DATA_TYPE.TEXT], isRequired: false },
    ],
    output: { label: 'Image', type: DATA_TYPE.IMAGE },
  },
  generate: {
    stage: STAGE.SHAPE,
    title: 'Generate shape',
    inputs: [
      {
        id: PORT.SOURCE,
        label: 'Image or text',
        accepts: [DATA_TYPE.IMAGE, DATA_TYPE.TEXT],
        isRequired: true,
      },
    ],
    output: { label: 'Shape', type: DATA_TYPE.SHAPE },
  },
  shapePreview: {
    stage: STAGE.SHAPE,
    title: 'Shape result',
    inputs: [modelInput('Shape', DATA_TYPE.SHAPE)],
    output: { label: 'Shape', type: DATA_TYPE.SHAPE },
  },
  texture: {
    stage: STAGE.TEXTURE,
    title: 'Texture',
    inputs: [modelInput('Shape', DATA_TYPE.SHAPE)],
    output: { label: 'Model', type: DATA_TYPE.MODEL },
  },
  modelPreview: {
    stage: STAGE.TEXTURE,
    title: 'Model result',
    inputs: [modelInput('Model', DATA_TYPE.MODEL)],
  },
  modelSource: {
    stage: STAGE.RIG,
    title: '3D model',
    inputs: [],
    output: { label: 'Model', type: DATA_TYPE.MODEL },
  },
  rigCheck: {
    stage: STAGE.RIG,
    title: 'Rig check',
    inputs: [modelInput('Model', DATA_TYPE.MODEL)],
    output: { label: 'Checked model', type: DATA_TYPE.CHECKED_MODEL },
  },
  rig: {
    stage: STAGE.RIG,
    title: 'Rig',
    inputs: [modelInput('Checked model', DATA_TYPE.CHECKED_MODEL)],
    output: { label: 'Rigged model', type: DATA_TYPE.RIGGED_MODEL },
  },
  rigPreview: {
    stage: STAGE.RIG,
    title: 'Rig result',
    inputs: [modelInput('Rigged model', DATA_TYPE.RIGGED_MODEL)],
  },
  rigSource: {
    stage: STAGE.ANIMATION,
    title: 'Rigged model',
    inputs: [],
    output: { label: 'Rigged model', type: DATA_TYPE.RIGGED_MODEL },
  },
  animate: {
    stage: STAGE.ANIMATION,
    title: 'Animate',
    inputs: [modelInput('Rigged model', DATA_TYPE.RIGGED_MODEL)],
    output: { label: 'Animated model', type: DATA_TYPE.ANIMATED_MODEL },
  },
  animationPreview: {
    stage: STAGE.ANIMATION,
    title: 'Animation result',
    inputs: [modelInput('Animated model', DATA_TYPE.ANIMATED_MODEL)],
  },
}

interface StageSpec {
  tab: Tab
  title: string
  action: string
  result: NodeKind
  /** Set when a stage continues from another stage in the same tab. `source` takes in its result. */
  source?: NodeKind
  needs?: Stage
}

export const STAGE_SPECS: Record<Stage, StageSpec> = {
  shape: {
    tab: TAB.MODEL,
    title: 'Shape',
    action: 'Generate shape',
    result: NODE_KIND.SHAPE_PREVIEW,
  },
  texture: {
    tab: TAB.MODEL,
    title: 'Texture',
    action: 'Add texture',
    result: NODE_KIND.MODEL_PREVIEW,
    source: NODE_KIND.TEXTURE,
    needs: STAGE.SHAPE,
  },
  rig: {
    tab: TAB.RIG,
    title: 'Rig',
    action: 'Generate rig',
    result: NODE_KIND.RIG_PREVIEW,
  },
  animation: {
    tab: TAB.ANIMATION,
    title: 'Animation',
    action: 'Generate animation',
    result: NODE_KIND.ANIMATION_PREVIEW,
  },
}

export function getTabStages(tab: Tab): Stage[] {
  return STAGE_ORDER.filter((stage) => STAGE_SPECS[stage].tab === tab)
}

/** For messages, for example "Texture in the 3D model tab". */
export function describeStage(stage: Stage): string {
  const { title, tab } = STAGE_SPECS[stage]
  return `${title} in the ${TAB_TITLES[tab]} tab`
}

// ponytail: one node per kind, so the kind is also the node id. Add ids when users can add nodes.
export interface Link {
  source: string
  target: string
  targetHandle?: string | null
}

export interface PipelineSettings {
  image: { url: string; name: string }
  prompt: { text: string }
  generate: { modelVersion: ModelVersion; faceLimit: number }
  modelSource: { modelId: string | null }
  rigSource: { modelId: string | null }
  animate: { presets: string[] }
}

export interface RunRequest {
  stage: Stage
  links: Link[]
  settings: PipelineSettings
  /** Steps of a failed run that do not have to run again. */
  finishedSteps?: NodeKind[]
}

export interface RunStep {
  kind: NodeKind
  isSkipped: boolean
}

export interface RunProblem {
  kind: NodeKind
  message: string
}

export interface RunPlan {
  steps: RunStep[]
  problems: RunProblem[]
}

export function isNodeKind(value: string): value is NodeKind {
  return Object.hasOwn(NODE_SPECS, value)
}

/** Every node that feeds `kind`, inputs first, ending with `kind` itself. */
function collectUpstream(kind: NodeKind, links: Link[], visited = new Set<NodeKind>()): NodeKind[] {
  if (visited.has(kind)) return []
  visited.add(kind)
  const sources = links.filter((link) => link.target === kind).map((link) => link.source)
  const upstream = sources
    .filter(isNodeKind)
    .flatMap((source) => collectUpstream(source, links, visited))
  return [...upstream, kind]
}

/** A link stays in one stage, or carries the result of a stage into the stage that needs it. */
function canCrossStages(source: NodeKind, target: NodeKind): boolean {
  const { stage } = NODE_SPECS[target]
  const { needs } = STAGE_SPECS[stage]
  if (NODE_SPECS[source].stage === stage) return true
  return needs !== undefined && STAGE_SPECS[needs].result === source
}

export function canConnect(link: Link, links: Link[]): boolean {
  if (!isNodeKind(link.source) || !isNodeKind(link.target)) return false
  if (!canCrossStages(link.source, link.target)) return false
  const output = NODE_SPECS[link.source].output
  const input = NODE_SPECS[link.target].inputs.find((port) => port.id === link.targetHandle)
  if (!output || !input || !input.accepts.includes(output.type)) return false

  const isPortTaken = links.some(
    (other) => other.target === link.target && other.targetHandle === link.targetHandle
  )
  if (isPortTaken) return false
  return !collectUpstream(link.source, links).includes(link.target)
}

function hasPrompt(settings: PipelineSettings): boolean {
  return settings.prompt.text.trim().length > 0
}

function isLinked(links: Link[], target: NodeKind, port: string): boolean {
  return links.some((link) => link.target === target && link.targetHandle === port)
}

type SettingsCheck = (settings: PipelineSettings, links: Link[]) => string | null

const CHOOSE_MODEL = 'Choose a model.'

const SETTINGS_CHECKS: Partial<Record<NodeKind, SettingsCheck>> = {
  image: ({ image }) => (image.url ? null : 'Choose an image.'),
  prompt: (settings, links) => {
    const isOnlySource = links.some(
      (link) => link.source === NODE_KIND.PROMPT && link.target === NODE_KIND.GENERATE
    )
    return isOnlySource && !hasPrompt(settings) ? 'Write a prompt.' : null
  },
  generate: ({ generate: { faceLimit } }) => {
    const isValid = Number.isInteger(faceLimit) && faceLimit > 0 && faceLimit <= MAX_FACES
    return isValid ? null : `Face limit must be from 1 to ${MAX_FACES.toLocaleString('en-US')}.`
  },
  modelSource: ({ modelSource }) => (modelSource.modelId ? null : CHOOSE_MODEL),
  rigSource: ({ rigSource }) => (rigSource.modelId ? null : CHOOSE_MODEL),
  animate: ({ animate: { presets } }) => {
    const isValid = presets.length > 0 && presets.length <= MAX_ANIMATIONS
    return isValid ? null : `Choose 1 to ${MAX_ANIMATIONS} animations.`
  },
}

function findProblem(kind: NodeKind, links: Link[], settings: PipelineSettings): string | null {
  const missing = NODE_SPECS[kind].inputs.find(
    (port) => port.isRequired && !isLinked(links, kind, port.id)
  )
  if (missing) return `Connect "${missing.label}".`
  return SETTINGS_CHECKS[kind]?.(settings, links) ?? null
}

/** Only nodes that lead to the result of the stage run. Image editing is skipped when there is no prompt. */
export function planRun({ stage, links, settings, finishedSteps = [] }: RunRequest): RunPlan {
  const kinds = collectUpstream(STAGE_SPECS[stage].result, links).filter(
    (kind) => NODE_SPECS[kind].stage === stage
  )
  const canEdit = hasPrompt(settings) && isLinked(links, NODE_KIND.EDIT_IMAGE, PORT.TEXT)
  const problems = kinds.flatMap((kind) => {
    const message = findProblem(kind, links, settings)
    return message ? [{ kind, message }] : []
  })
  const unfinished = kinds.filter((kind) => !finishedSteps.includes(kind))
  const steps = unfinished.map((kind) => ({
    kind,
    isSkipped:
      (kind === NODE_KIND.EDIT_IMAGE && !canEdit) ||
      (kind === NODE_KIND.PROMPT && !hasPrompt(settings)),
  }))
  return { steps, problems }
}
