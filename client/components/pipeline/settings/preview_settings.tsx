import { usePipelineNode } from '~/hooks/use_pipeline_node'
import { NODE_KIND } from '~/lib/pipeline'
import { NODE_STATUS } from '~/stores/use_pipeline_store'

export function PreviewSettings() {
  const { status } = usePipelineNode(NODE_KIND.PREVIEW)

  return (
    <div className="preview-box">
      {status === NODE_STATUS.DONE
        ? 'Mock run complete. No real model was made.'
        : 'Run the flow to see the result.'}
    </div>
  )
}
