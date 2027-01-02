import { isTabDone } from '~/lib/node_states'
import { getTabStages, TAB, TAB_ORDER, TAB_TITLES } from '~/lib/pipeline'
import { usePipelineStore } from '~/stores/use_pipeline_store'

export function useStageTabs() {
  const activeTab = usePipelineStore((state) => state.activeTab)
  const setActiveTab = usePipelineStore((state) => state.setActiveTab)
  const nodeStates = usePipelineStore((state) => state.nodeStates)
  const tabs = TAB_ORDER.map((tab) => ({
    tab,
    title: TAB_TITLES[tab],
    isDone: isTabDone(nodeStates, tab),
  }))
  return {
    tabs,
    activeTab,
    setActiveTab,
    hasStages: getTabStages(activeTab).length > 0,
    isPreview: activeTab === TAB.PREVIEW,
  }
}
