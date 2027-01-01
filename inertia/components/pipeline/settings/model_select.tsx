import { Select } from 'antd'
import { Field } from '~/components/ui/field'
import type { LibraryModel } from '~/lib/model_library'

interface ModelSelectProps {
  id: string
  label: string
  options: LibraryModel[]
  modelId: string | null
  onSelect: (modelId: string) => void
}

export function ModelSelect({ id, label, options, modelId, onSelect }: ModelSelectProps) {
  return (
    <Field label={label} htmlFor={id}>
      <Select
        id={id}
        variant="filled"
        placeholder="Choose a model"
        // Newest first
        options={options.map((model) => ({ value: model.id, label: model.name })).reverse()}
        value={modelId}
        onChange={onSelect}
      />
    </Field>
  )
}
