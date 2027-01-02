import { RiRefreshLine, RiSparklingLine } from '@remixicon/react'
import { Button } from 'antd'
import { CostDialog } from '~/components/cost/cost_dialog'
import { ICON_SIZE } from '~/components/ui/icon_size'
import { usePipelineRun } from '~/hooks/use_pipeline_run'
import { STAGE_SPECS } from '~/lib/pipeline'

/** The buttons that start a paid run. Only tabs with stages show them. */
export function RunControls() {
  const run = usePipelineRun()
  const { isRunning, next, repeat, review } = run

  const NextIcon = run.isRetry ? RiRefreshLine : RiSparklingLine

  return (
    <>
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
    </>
  )
}
