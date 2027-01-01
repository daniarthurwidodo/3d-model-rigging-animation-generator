import type { PipelineSettings } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

export function useNodeSettings<K extends keyof PipelineSettings>(kind: K) {
  const settings = usePipelineStore((state) => state.settings[kind])
  const updateSettings = usePipelineStore((state) => state.updateSettings)
  return {
    settings,
    update: (patch: Partial<PipelineSettings[K]>) => updateSettings(kind, patch),
  }
}
