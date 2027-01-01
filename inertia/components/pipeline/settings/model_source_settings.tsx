import { RiUpload2Line } from '@remixicon/react'
import { Button, Upload } from 'antd'
import { ModelSelect } from '~/components/pipeline/settings/model_select'
import { ErrorMessage } from '~/components/ui/error_message'
import { ICON_SIZE } from '~/components/ui/icon_size'
import { useModelSource } from '~/hooks/use_model_source'
import { MODEL_FILE_EXTENSIONS, MODEL_TYPE } from '~/lib/model_library'

export function ModelSourceSettings() {
  const source = useModelSource(MODEL_TYPE.MODEL)

  return (
    <>
      <ModelSelect
        id="model-source"
        label="Model to rig"
        options={source.options}
        modelId={source.modelId}
        onSelect={source.selectModel}
      />
      <Upload
        className="full-width-upload"
        accept={MODEL_FILE_EXTENSIONS.join(',')}
        showUploadList={false}
        beforeUpload={(file) => {
          source.uploadFile(file)
          // Only keep the file in the browser. Returning false stops the request.
          return false
        }}
      >
        <Button block variant="filled" color="default" icon={<RiUpload2Line size={ICON_SIZE} />}>
          Upload model
        </Button>
      </Upload>
      <ErrorMessage message={source.problem} />
    </>
  )
}
