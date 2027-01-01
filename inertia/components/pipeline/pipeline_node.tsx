import type { NodeProps } from '@xyflow/react'
import { ConfigProvider } from 'antd'
import { NodeHeader } from '~/components/pipeline/node_header'
import { NodePorts } from '~/components/pipeline/node_ports'
import { NODE_SETTINGS } from '~/components/pipeline/settings/node_settings'
import { ErrorMessage } from '~/components/ui/error_message'
import { usePipelineNode } from '~/hooks/use_pipeline_node'

export function PipelineNode({ id }: NodeProps) {
  const { kind, title, status, message, isLocked } = usePipelineNode(id)
  const Settings = NODE_SETTINGS[kind]

  return (
    <section className="node" data-status={status} aria-label={title}>
      <NodeHeader kind={kind} title={title} status={status} />
      <NodePorts kind={kind} />
      <div className="node-body nodrag">
        <ConfigProvider componentDisabled={isLocked}>
          <Settings kind={kind} />
        </ConfigProvider>
        <ErrorMessage message={message} />
      </div>
    </section>
  )
}
