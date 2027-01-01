import { Select } from 'antd'
import { Field } from '~/components/ui/field'
import { useNodeSettings } from '~/hooks/use_node_settings'
import { ANIMATION_PRESETS, MAX_ANIMATIONS, NODE_KIND } from '~/lib/pipeline'

const FIELD_ID = 'animate-presets'
const PRESET_OPTIONS = ANIMATION_PRESETS.map((preset) => ({ value: preset, label: preset }))

export function AnimateSettings() {
  const { settings, update } = useNodeSettings(NODE_KIND.ANIMATE)

  return (
    <Field label={`Animations, up to ${MAX_ANIMATIONS}`} htmlFor={FIELD_ID}>
      <Select
        id={FIELD_ID}
        mode="multiple"
        variant="filled"
        placeholder="Choose animations"
        maxCount={MAX_ANIMATIONS}
        options={PRESET_OPTIONS}
        value={settings.presets}
        onChange={(presets) => update({ presets })}
      />
    </Field>
  )
}
