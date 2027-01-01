import { RiResetLeftLine, RiSparklingLine } from '@remixicon/react'
import { Button } from 'antd'
import { CostDialog } from '~/components/cost/cost_dialog'
import { StageTabs } from '~/components/stage_tabs'
import { ICON_SIZE } from '~/components/ui/icon_size'
import { usePipelineRun } from '~/hooks/use_pipeline_run'

export function Toolbar() {
  const { isRunning, isReviewing, action, review, cancelReview, confirm, reset } = usePipelineRun()

  return (
    <header className="toolbar">
      <h1>3D Model Generator</h1>
      <span className="muted">Mock mode</span>
      <StageTabs />
      <Button
        type="text"
        icon={<RiResetLeftLine size={ICON_SIZE} />}
        onClick={reset}
        disabled={isRunning}
      >
        Reset
      </Button>
      <Button
        type="primary"
        icon={<RiSparklingLine size={ICON_SIZE} />}
        onClick={review}
        disabled={isRunning}
      >
        {isRunning ? 'Generating…' : action}
      </Button>
      <CostDialog isOpen={isReviewing} onCancel={cancelReview} onConfirm={confirm} />
    </header>
  )
}
