import { useState } from 'react'
import { useNodeSettings } from '~/hooks/use_node_settings'
import {
  createUpload,
  findModelFileProblem,
  SOURCE_NODES,
  type ModelType,
} from '~/lib/model_library'
import { usePipelineStore } from '~/stores/use_pipeline_store'

/** The models that a source node offers, and the one that is chosen. */
export function useModelSource(type: ModelType) {
  const { settings, update } = useNodeSettings(SOURCE_NODES[type])
  const models = usePipelineStore((state) => state.models)
  const addModel = usePipelineStore((state) => state.addModel)
  const [problem, setProblem] = useState<string | null>(null)

  function uploadFile(file: File) {
    const fileProblem = findModelFileProblem(file)
    setProblem(fileProblem)
    if (!fileProblem) addModel(createUpload(models, file.name))
  }

  return {
    options: models.filter((model) => model.type === type),
    modelId: settings.modelId,
    selectModel: (modelId: string) => update({ modelId }),
    problem,
    uploadFile,
  }
}
