import {
  RiBodyScanLine,
  RiBox3Line,
  RiChatQuoteLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiImageLine,
  RiLoader4Line,
  RiMagicLine,
  RiPaletteLine,
  RiRunLine,
  RiSearchEyeLine,
  RiSkipForwardLine,
  type RemixiconComponentType,
} from '@remixicon/react'
import { ICON_SIZE } from '~/components/ui/icon_size'
import type { NodeKind } from '~/lib/pipeline'
import type { NodeStatus } from '~/lib/node_states'

const STATUS_ICON_SIZE = 14

const KIND_ICONS: Record<NodeKind, RemixiconComponentType> = {
  image: RiImageLine,
  prompt: RiChatQuoteLine,
  editImage: RiMagicLine,
  generate: RiBox3Line,
  shapePreview: RiEyeLine,
  texture: RiPaletteLine,
  modelPreview: RiEyeLine,
  modelSource: RiBox3Line,
  rigCheck: RiSearchEyeLine,
  rig: RiBodyScanLine,
  rigPreview: RiEyeLine,
  rigSource: RiBodyScanLine,
  animate: RiRunLine,
  animationPreview: RiEyeLine,
}

const STATUS_VIEWS: Record<NodeStatus, { label: string; Icon: RemixiconComponentType } | null> = {
  idle: null,
  running: { label: 'Running', Icon: RiLoader4Line },
  done: { label: 'Done', Icon: RiCheckLine },
  skipped: { label: 'Skipped', Icon: RiSkipForwardLine },
  error: { label: 'Fix this', Icon: RiErrorWarningLine },
  failed: { label: 'Failed', Icon: RiErrorWarningLine },
}

interface NodeHeaderProps {
  kind: NodeKind
  title: string
  status: NodeStatus
}

export function NodeHeader({ kind, title, status }: NodeHeaderProps) {
  const KindIcon = KIND_ICONS[kind]
  const statusView = STATUS_VIEWS[status]

  return (
    <header className="node-header">
      <KindIcon size={ICON_SIZE} aria-hidden />
      <h2>{title}</h2>
      <span className="node-status" role="status">
        {statusView && (
          <>
            <statusView.Icon size={STATUS_ICON_SIZE} aria-hidden />
            {statusView.label}
          </>
        )}
      </span>
    </header>
  )
}
