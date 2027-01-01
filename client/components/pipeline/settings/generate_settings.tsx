import { Field } from '~/components/ui/field'
import { useNodeSettings } from '~/hooks/use_node_settings'
import { MAX_FACES, MODEL_VERSIONS, NODE_KIND, type ModelVersion } from '~/lib/pipeline'

export function GenerateSettings() {
  const { settings, update } = useNodeSettings(NODE_KIND.GENERATE)

  return (
    <>
      <Field label="Tripo model">
        <select
          value={settings.modelVersion}
          onChange={(event) => update({ modelVersion: event.target.value as ModelVersion })}
        >
          {MODEL_VERSIONS.map((version) => (
            <option key={version}>{version}</option>
          ))}
        </select>
      </Field>
      <Field label="Face limit">
        <input
          type="number"
          min={1}
          max={MAX_FACES}
          value={settings.faceLimit || ''}
          onChange={(event) => update({ faceLimit: event.target.valueAsNumber || 0 })}
        />
      </Field>
    </>
  )
}
