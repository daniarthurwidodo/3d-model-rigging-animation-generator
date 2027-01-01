import { ModelSelect } from '~/components/pipeline/settings/model_select'
import { useModelSource } from '~/hooks/use_model_source'
import { MODEL_TYPE } from '~/lib/model_library'

export function RigSourceSettings() {
  const { options, modelId, selectModel } = useModelSource(MODEL_TYPE.RIGGED)

  return (
    <>
      <ModelSelect
        id="rig-source"
        label="Model to animate"
        options={options}
        modelId={modelId}
        onSelect={selectModel}
      />
      <p className="node-hint">Only models rigged in this app. Rig your own file first.</p>
    </>
  )
}
