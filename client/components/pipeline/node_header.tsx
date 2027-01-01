import type { NodeStatus } from '~/stores/use_pipeline_store'

const STATUS_LABELS: Record<NodeStatus, string> = {
  idle: 'Ready',
  running: 'Running…',
  done: 'Done',
  skipped: 'Skipped',
  error: 'Needs attention',
}

interface NodeHeaderProps {
  title: string
  status: NodeStatus
}

export function NodeHeader({ title, status }: NodeHeaderProps) {
  return (
    <header className="node-header">
      <h2>{title}</h2>
      <span className="node-status" role="status">
        {STATUS_LABELS[status]}
      </span>
    </header>
  )
}
