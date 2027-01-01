import { RiRefreshLine, RiResetLeftLine, RiSparklingLine } from '@remixicon/react'
import { Button } from 'antd'
import { CostDialog } from '~/components/cost/cost_dialog'
import { StageTabs } from '~/components/stage_tabs'
import { ICON_SIZE } from '~/components/ui/icon_size'
import { usePipelineRun } from '~/hooks/use_pipeline_run'
import { STAGE_SPECS } from '~/lib/pipeline'

export function Toolbar() {
  const run = usePipelineRun()
  const { isRunning, next, repeat, review } = run

  const NextIcon = run.isRetry ? RiRefreshLine : RiSparklingLine

  return (
    <header className="toolbar">
      <h1>3D Model Generator</h1>
      <span className="muted">Mock mode</span>
      <StageTabs />
      <Button
        type="text"
        icon={<RiResetLeftLine size={ICON_SIZE} />}
        onClick={run.reset}
        disabled={isRunning}
      >
        Reset
      </Button>
      {repeat.map((stage) => (
        <Button key={stage} onClick={() => review(stage)} disabled={isRunning}>
          {STAGE_SPECS[stage].action} again
        </Button>
      ))}
      <Button
        type="primary"
        icon={<NextIcon size={ICON_SIZE} />}
        onClick={() => review(next)}
        disabled={isRunning}
      >
        {isRunning ? 'Generating…' : run.nextAction}
      </Button>
      <CostDialog
        stage={run.reviewStage}
        isOpen={run.isReviewing}
        onCancel={run.cancelReview}
        onConfirm={run.confirm}
      />
    </header>
  )
}
