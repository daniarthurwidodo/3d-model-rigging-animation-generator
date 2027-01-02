import { lazy, Suspense } from 'react'
import { PipelineCanvas } from '~/components/pipeline/pipeline_canvas'
import { useStageTabs } from '~/hooks/use_stage_tabs'

// three.js is large, so the preview loads only when its tab opens.
const PreviewTab = lazy(async () => ({
  default: (await import('~/components/preview/preview_tab')).PreviewTab,
}))

export function Workspace() {
  const { isPreview } = useStageTabs()
  if (!isPreview) return <PipelineCanvas />
  return (
    <Suspense fallback={<p className="preview-message">Loading the 3D preview…</p>}>
      <PreviewTab />
    </Suspense>
  )
}
