import { Input } from 'antd'
import { Field } from '~/components/ui/field'
import { useNodeSettings } from '~/hooks/use_node_settings'
import { MAX_PROMPT_LENGTH, NODE_KIND } from '~/lib/pipeline'

const FIELD_ID = 'prompt-text'

export function PromptSettings() {
  const { settings, update } = useNodeSettings(NODE_KIND.PROMPT)

  return (
    <Field label="Describe a change" htmlFor={FIELD_ID}>
      <Input.TextArea
        id={FIELD_ID}
        variant="filled"
        rows={3}
        maxLength={MAX_PROMPT_LENGTH}
        value={settings.text}
        placeholder="Give the character red armor"
        onChange={(event) => update({ text: event.target.value })}
      />
    </Field>
  )
}
