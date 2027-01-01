import { useStageSource } from '~/hooks/use_stage_source'
import type { NodeKind } from '~/lib/pipeline'

interface SourceSettingsProps {
  kind: NodeKind
}

export function SourceSettings({ kind }: SourceSettingsProps) {
  const { title, isReady } = useStageSource(kind)

  return (
    <p className="node-hint">
      {isReady ? `Ready, from the ${title} tab.` : `Waiting for the ${title} tab.`}
    </p>
  )
}
