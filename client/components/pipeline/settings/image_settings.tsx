import { ErrorMessage } from '~/components/ui/error_message'
import { Field } from '~/components/ui/field'
import { ACCEPTED_IMAGE_TYPES, useImageUpload } from '~/hooks/use_image_upload'

export function ImageSettings() {
  const { image, problem, selectFile } = useImageUpload()

  return (
    <>
      <img className="node-image" src={image.url} alt={image.name} draggable={false} />
      <Field label={image.name}>
        <input
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(',')}
          onChange={(event) => {
            selectFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
      </Field>
      <ErrorMessage message={problem} />
    </>
  )
}
