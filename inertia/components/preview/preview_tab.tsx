import { ModelPreview } from '~/components/preview/model_preview'

export function PreviewTab() {
  return (
    <div className="preview-tab">
      <ModelPreview />
      <p className="node-hint preview-note">
        This is a sample character with free animations. Results of real runs will show here when
        generation is connected.
      </p>
    </div>
  )
}
