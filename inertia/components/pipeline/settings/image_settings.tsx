import { RiUpload2Line } from '@remixicon/react'
import { Button, Upload } from 'antd'
import { ErrorMessage } from '~/components/ui/error_message'
import { ICON_SIZE } from '~/components/ui/icon_size'
import { ACCEPTED_IMAGE_TYPES, useImageUpload } from '~/hooks/use_image_upload'

export function ImageSettings() {
  const { image, problem, selectFile } = useImageUpload()

  return (
    <>
      <img className="node-image" src={image.url} alt={image.name} draggable={false} />
      <Upload
        className="full-width-upload"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        showUploadList={false}
        beforeUpload={(file) => {
          selectFile(file)
          // Only keep the file in the browser. Returning false stops the request.
          return false
        }}
      >
        <Button block variant="filled" color="default" icon={<RiUpload2Line size={ICON_SIZE} />}>
          Replace image
        </Button>
      </Upload>
      <ErrorMessage message={problem} />
    </>
  )
}
