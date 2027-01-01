export const NODE_KIND = {
  IMAGE: 'image',
  PROMPT: 'prompt',
  EDIT_IMAGE: 'editImage',
  GENERATE: 'generate',
  RIG_CHECK: 'rigCheck',
  RIG: 'rig',
  ANIMATE: 'animate',
  PREVIEW: 'preview',
} as const
export type NodeKind = (typeof NODE_KIND)[keyof typeof NODE_KIND]

export const DATA_TYPE = {
  IMAGE: 'image',
  TEXT: 'text',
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
  title: string
  inputs: InputPort[]
  output?: { label: string; type: DataType }
}

export const NODE_SPECS: Record<NodeKind, NodeSpec> = {
  image: { title: 'Image', inputs: [], output: { label: 'Image', type: DATA_TYPE.IMAGE } },
  prompt: {
    title: 'Prompt (optional)',
    inputs: [],
    output: { label: 'Text', type: DATA_TYPE.TEXT },
  },
  editImage: {
    title: 'Edit image',
    inputs: [
      { id: PORT.IMAGE, label: 'Image', accepts: [DATA_TYPE.IMAGE], isRequired: true },
      { id: PORT.TEXT, label: 'Text', accepts: [DATA_TYPE.TEXT], isRequired: false },
    ],
    output: { label: 'Image', type: DATA_TYPE.IMAGE },
  },
  generate: {
    title: 'Generate 3D',
    inputs: [
      {
        id: PORT.SOURCE,
        label: 'Image or text',
        accepts: [DATA_TYPE.IMAGE, DATA_TYPE.TEXT],
        isRequired: true,
      },
    ],
    output: { label: 'Model', type: DATA_TYPE.MODEL },
  },
  rigCheck: {
    title: 'Rig check',
    inputs: [{ id: PORT.MODEL, label: 'Model', accepts: [DATA_TYPE.MODEL], isRequired: true }],
    output: { label: 'Checked model', type: DATA_TYPE.CHECKED_MODEL },
  },
  rig: {
    title: 'Rig',
    inputs: [
      {
        id: PORT.MODEL,
        label: 'Checked model',
        accepts: [DATA_TYPE.CHECKED_MODEL],
        isRequired: true,
      },
    ],
    output: { label: 'Rigged model', type: DATA_TYPE.RIGGED_MODEL },
  },
  animate: {
    title: 'Animate',
    inputs: [
      {
        id: PORT.MODEL,
        label: 'Rigged model',
        accepts: [DATA_TYPE.RIGGED_MODEL],
        isRequired: true,
      },
    ],
    output: { label: 'Animated model', type: DATA_TYPE.ANIMATED_MODEL },
  },
  preview: {
    title: 'Preview',
    inputs: [
      {
        id: PORT.MODEL,
        label: 'Any model',
        accepts: [
          DATA_TYPE.MODEL,
          DATA_TYPE.CHECKED_MODEL,
          DATA_TYPE.RIGGED_MODEL,
          DATA_TYPE.ANIMATED_MODEL,
        ],
        isRequired: true,
      },
    ],
  },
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
  animate: { presets: string[] }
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

export function canConnect(link: Link, links: Link[]): boolean {
  if (!isNodeKind(link.source) || !isNodeKind(link.target)) return false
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

/** Only nodes that lead to Preview run. Image editing is skipped when there is no prompt. */
export function planRun(links: Link[], settings: PipelineSettings): RunPlan {
  const kinds = collectUpstream(NODE_KIND.PREVIEW, links)
  const canEdit = hasPrompt(settings) && isLinked(links, NODE_KIND.EDIT_IMAGE, PORT.TEXT)
  const problems = kinds.flatMap((kind) => {
    const message = findProblem(kind, links, settings)
    return message ? [{ kind, message }] : []
  })
  const steps = kinds.map((kind) => ({
    kind,
    isSkipped:
      (kind === NODE_KIND.EDIT_IMAGE && !canEdit) ||
      (kind === NODE_KIND.PROMPT && !hasPrompt(settings)),
  }))
  return { steps, problems }
}
