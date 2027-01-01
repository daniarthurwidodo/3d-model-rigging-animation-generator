import { Field } from '~/components/ui/field'
import { useNodeSettings } from '~/hooks/use_node_settings'
import { NODE_KIND } from '~/lib/pipeline'

export function PromptSettings() {
  const { settings, update } = useNodeSettings(NODE_KIND.PROMPT)

  return (
    <Field label="Describe a change to the image">
      <textarea
        rows={3}
        value={settings.text}
        placeholder="Give the character red armor"
        onChange={(event) => update({ text: event.target.value })}
      />
    </Field>
  )
}
