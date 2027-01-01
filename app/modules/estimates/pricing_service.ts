import type { EstimateLine } from '../../../inertia/lib/estimate.js'
import {
  DATA_TYPE,
  isNodeKind,
  NODE_KIND,
  NODE_SPECS,
  planRun,
  type ModelVersion,
  type NodeKind,
  type RunRequest,
} from '../../../inertia/lib/pipeline.js'

/**
 * US cents, from https://developers.tripo3d.ai/en/pricing.md (read 2027-01-01).
 * Generation prices are without texture. Adding the standard texture later costs the same in total.
 */
const IMAGE_TO_MODEL_CENTS: Record<ModelVersion, number> = { 'H3.1': 20, 'H3.5': 30 }
const TEXT_TO_MODEL_CENTS: Record<ModelVersion, number> = { 'H3.1': 10, 'H3.5': 30 }
const EDIT_IMAGE_CENTS = 5
const TEXTURE_CENTS = 10
const RIG_CENTS = 25
const ANIMATION_CENTS = 10

type PriceRule = (request: RunRequest) => Pick<EstimateLine, 'cents' | 'detail'>

function isTextToModel({ links }: RunRequest): boolean {
  const source = links.find((link) => link.target === NODE_KIND.GENERATE)?.source ?? ''
  return isNodeKind(source) && NODE_SPECS[source].output?.type === DATA_TYPE.TEXT
}

const PRICE_RULES: Partial<Record<NodeKind, PriceRule>> = {
  editImage: () => ({ cents: EDIT_IMAGE_CENTS, detail: 'Seedream v5' }),
  generate: (request) => {
    const { modelVersion } = request.settings.generate
    const isFromText = isTextToModel(request)
    const prices = isFromText ? TEXT_TO_MODEL_CENTS : IMAGE_TO_MODEL_CENTS
    return {
      cents: prices[modelVersion],
      detail: `${modelVersion}, from ${isFromText ? 'text' : 'image'}`,
    }
  },
  texture: () => ({ cents: TEXTURE_CENTS, detail: 'Standard' }),
  rigCheck: () => ({ cents: 0, detail: 'Free' }),
  rig: () => ({ cents: RIG_CENTS, detail: 'Skeleton' }),
  animate: ({ settings }) => ({
    cents: settings.animate.presets.length * ANIMATION_CENTS,
    detail: settings.animate.presets.join(', '),
  }),
}

/** Prices only the steps that will run. Steps without a rule do not call Tripo. */
export function priceRun(request: RunRequest): EstimateLine[] {
  const { steps } = planRun(request)
  return steps.flatMap(({ kind, isSkipped }) => {
    const rule = PRICE_RULES[kind]
    if (!rule || isSkipped) return []
    return [{ kind, title: NODE_SPECS[kind].title, ...rule(request) }]
  })
}
