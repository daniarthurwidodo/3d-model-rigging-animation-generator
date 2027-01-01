import { Modal, Skeleton } from 'antd'
import { CostSummary } from '~/components/cost/cost_summary'
import { ErrorMessage } from '~/components/ui/error_message'
import { useCostEstimate } from '~/hooks/use_cost_estimate'
import type { Stage } from '~/lib/pipeline'

const DIALOG_WIDTH = 420

interface CostDialogProps {
  stage: Stage
  isOpen: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function CostDialog({ stage, isOpen, onCancel, onConfirm }: CostDialogProps) {
  const { estimate, error, isFetching, canAfford, retry } = useCostEstimate(stage, isOpen)

  return (
    <Modal
      title={<span className="heading">Review cost</span>}
      open={isOpen}
      width={DIALOG_WIDTH}
      centered
      okText={error ? 'Try again' : 'Confirm mock run'}
      okButtonProps={{ disabled: isFetching || (!error && !canAfford) }}
      onOk={() => (error ? retry() : onConfirm())}
      onCancel={onCancel}
    >
      <div className="cost-body" aria-live="polite" aria-busy={isFetching}>
        {isFetching && <Skeleton active title={false} paragraph={{ rows: 6 }} />}
        {!isFetching && <ErrorMessage message={error?.message} />}
        {!isFetching && !error && estimate && <CostSummary estimate={estimate} />}
      </div>
    </Modal>
  )
}
