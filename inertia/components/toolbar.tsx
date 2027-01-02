import { RiResetLeftLine } from '@remixicon/react'
import { Button } from 'antd'
import { RunControls } from '~/components/run_controls'
import { StageTabs } from '~/components/stage_tabs'
import { ICON_SIZE } from '~/components/ui/icon_size'
import { useStageTabs } from '~/hooks/use_stage_tabs'
import { usePipelineStore } from '~/stores/use_pipeline_store'

export function Toolbar() {
  const { hasStages } = useStageTabs()
  const isRunning = usePipelineStore((state) => state.isRunning)
  const reset = usePipelineStore((state) => state.reset)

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
      {hasStages && <RunControls />}
    </header>
  )
}
