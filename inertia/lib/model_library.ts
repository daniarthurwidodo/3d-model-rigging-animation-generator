import { NODE_KIND, STAGE, type PipelineSettings, type Stage } from './pipeline.js'

export const MODEL_TYPE = { MODEL: 'model', RIGGED: 'rigged' } as const
export type ModelType = (typeof MODEL_TYPE)[keyof typeof MODEL_TYPE]

export interface LibraryModel {
  id: string
  name: string
  type: ModelType
}

/** The node that uses each type of model. */
export const SOURCE_NODES = {
  model: NODE_KIND.MODEL_SOURCE,
  rigged: NODE_KIND.RIG_SOURCE,
} as const

/** Mock data, so that rigging and animation can be tried without a run. */
export const SAMPLE_MODELS: LibraryModel[] = [
  { id: 'sample-model', name: 'Sample character', type: MODEL_TYPE.MODEL },
  { id: 'sample-rigged', name: 'Sample character, rigged', type: MODEL_TYPE.RIGGED },
]

export const MODEL_FILE_EXTENSIONS = ['.glb', '.fbx', '.obj', '.stl']
const MAX_MODEL_FILE_BYTES = 150 * 1024 * 1024

function createModel(models: LibraryModel[], name: string, type: ModelType): LibraryModel {
  return { id: `${type}-${models.length + 1}`, name, type }
}

export function createUpload(models: LibraryModel[], fileName: string): LibraryModel {
  return createModel(models, fileName, MODEL_TYPE.MODEL)
}

interface FinishedRun {
  stage: Stage
  models: LibraryModel[]
  settings: PipelineSettings
}

/** Returns the model that a finished run adds to the library, or null if it adds none. */
export function createResult({ stage, models, settings }: FinishedRun): LibraryModel | null {
  if (stage === STAGE.TEXTURE) {
    const count = models.filter((model) => model.type === MODEL_TYPE.MODEL).length
    return createModel(models, `Model ${count}`, MODEL_TYPE.MODEL)
  }
  if (stage !== STAGE.RIG) return null
  const source = models.find((model) => model.id === settings.modelSource.modelId)
  return createModel(models, `${source?.name ?? 'Model'}, rigged`, MODEL_TYPE.RIGGED)
}

export function findModelFileProblem({ name, size }: { name: string; size: number }) {
  const lowerName = name.toLowerCase()
  const isSupported = MODEL_FILE_EXTENSIONS.some((extension) => lowerName.endsWith(extension))
  if (!isSupported) return 'Use a GLB, FBX, OBJ or STL file.'
  if (size === 0) return 'The file is empty.'
  if (size > MAX_MODEL_FILE_BYTES) return 'The file must be 150 MB or smaller.'
  return null
}
