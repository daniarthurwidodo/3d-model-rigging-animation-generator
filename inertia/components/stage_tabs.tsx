import { RiBodyScanLine, RiBox3Line, RiCheckLine, RiEyeLine, RiRunLine } from '@remixicon/react'
import { Tabs } from 'antd'
import { ICON_SIZE } from '~/components/ui/icon_size'
import { useStageTabs } from '~/hooks/use_stage_tabs'
import type { Tab } from '~/lib/pipeline'

const TAB_ICONS = {
  model: RiBox3Line,
  rig: RiBodyScanLine,
  animation: RiRunLine,
  preview: RiEyeLine,
}

export function StageTabs() {
  const { tabs, activeTab, setActiveTab } = useStageTabs()

  const items = tabs.map(({ tab, title, isDone }) => {
    const Icon = TAB_ICONS[tab]
    return {
      key: tab,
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
      activeKey={activeTab}
      onChange={(key) => setActiveTab(key as Tab)}
    />
  )
}
