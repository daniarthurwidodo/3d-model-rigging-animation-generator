import { usePipelineNode } from '~/hooks/use_pipeline_node'
import { NODE_STATUS } from '~/lib/node_states'
import type { NodeKind } from '~/lib/pipeline'

interface PreviewSettingsProps {
  kind: NodeKind
}

export function PreviewSettings({ kind }: PreviewSettingsProps) {
  const { status } = usePipelineNode(kind)

  return (
    <div className="preview-box">
      {status === NODE_STATUS.DONE
        ? 'Mock run complete. No real file was made.'
        : 'Generate to see the result.'}
    </div>
  )
}
