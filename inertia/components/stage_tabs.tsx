import { RiBodyScanLine, RiBox3Line, RiCheckLine, RiRunLine } from '@remixicon/react'
import { Tabs } from 'antd'
import { ICON_SIZE } from '~/components/ui/icon_size'
import { useStageTabs } from '~/hooks/use_stage_tabs'
import type { Stage } from '~/lib/pipeline'

const STAGE_ICONS = { model: RiBox3Line, rig: RiBodyScanLine, animation: RiRunLine }

export function StageTabs() {
  const { stages, activeStage, setActiveStage } = useStageTabs()

  const items = stages.map(({ stage, title, isDone }) => {
    const Icon = STAGE_ICONS[stage]
    return {
      key: stage,
      label: (
        <span className="stage-tab">
          <Icon size={ICON_SIZE} aria-hidden />
          {title}
          {isDone && <RiCheckLine size={ICON_SIZE} role="img" aria-label="Done" />}
        </span>
      ),
    }
  })

  return (
    <Tabs
      className="stage-tabs"
      items={items}
      activeKey={activeStage}
      onChange={(key) => setActiveStage(key as Stage)}
    />
  )
}
