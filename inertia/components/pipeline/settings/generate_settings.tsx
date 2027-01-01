import { InputNumber, Select } from 'antd'
import { Field } from '~/components/ui/field'
import { useNodeSettings } from '~/hooks/use_node_settings'
import { MAX_FACES, MODEL_VERSIONS, NODE_KIND } from '~/lib/pipeline'

const MODEL_FIELD_ID = 'generate-model'
const FACE_LIMIT_FIELD_ID = 'generate-face-limit'
const MODEL_OPTIONS = MODEL_VERSIONS.map((version) => ({ value: version, label: version }))

export function GenerateSettings() {
  const { settings, update } = useNodeSettings(NODE_KIND.GENERATE)

  return (
    <>
      <Field label="Tripo model" htmlFor={MODEL_FIELD_ID}>
        <Select
          id={MODEL_FIELD_ID}
          variant="filled"
          options={MODEL_OPTIONS}
          value={settings.modelVersion}
          onChange={(modelVersion) => update({ modelVersion })}
        />
      </Field>
      <Field label="Face limit" htmlFor={FACE_LIMIT_FIELD_ID}>
        <InputNumber
          id={FACE_LIMIT_FIELD_ID}
          className="full-width"
          variant="filled"
          min={1}
          max={MAX_FACES}
          precision={0}
          value={settings.faceLimit || null}
          onChange={(faceLimit) => update({ faceLimit: faceLimit ?? 0 })}
        />
      </Field>
    </>
  )
}
