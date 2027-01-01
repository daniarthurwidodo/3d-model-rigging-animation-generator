import { usePipelineNode } from '~/hooks/use_pipeline_node'
import { NODE_STATUS } from '~/lib/node_states'
import type { NodeKind } from '~/lib/pipeline'

const DONE_MESSAGES: Partial<Record<NodeKind, string>> = {
  shapePreview: 'Mock shape ready. Check it here, then add the texture.',
}

interface PreviewSettingsProps {
  kind: NodeKind
}

export function PreviewSettings({ kind }: PreviewSettingsProps) {
  const { status } = usePipelineNode(kind)

  return (
    <div className="preview-box">
      {status === NODE_STATUS.DONE
        ? (DONE_MESSAGES[kind] ?? 'Mock run complete. No real file was made.')
        : 'Generate to see the result.'}
    </div>
  )
}
