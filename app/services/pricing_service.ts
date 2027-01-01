import type { EstimateLine, EstimateRequest } from '../../inertia/lib/estimate.js'
import {
  DATA_TYPE,
  isNodeKind,
  NODE_KIND,
  NODE_SPECS,
  planRun,
  type ModelVersion,
  type NodeKind,
} from '../../inertia/lib/pipeline.js'

/**
 * US cents, from https://developers.tripo3d.ai/en/pricing.md (read 2027-01-01).
 * Generation prices include the standard texture.
 */
const IMAGE_TO_MODEL_CENTS: Record<ModelVersion, number> = { 'H3.1': 30, 'H3.5': 40 }
const TEXT_TO_MODEL_CENTS: Record<ModelVersion, number> = { 'H3.1': 20, 'H3.5': 40 }
const EDIT_IMAGE_CENTS = 5
const RIG_CENTS = 25
const ANIMATION_CENTS = 10

type PriceRule = (request: EstimateRequest) => Pick<EstimateLine, 'cents' | 'detail'>

function isTextToModel({ links }: EstimateRequest): boolean {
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
  rigCheck: () => ({ cents: 0, detail: 'Free' }),
  rig: () => ({ cents: RIG_CENTS, detail: 'Skeleton' }),
  animate: ({ settings }) => ({
    cents: settings.animate.presets.length * ANIMATION_CENTS,
    detail: settings.animate.presets.join(', '),
  }),
}

/** Prices only the steps that will run. Steps without a rule do not call Tripo. */
export function priceRun(request: EstimateRequest): EstimateLine[] {
  const { steps } = planRun(request.links, request.settings)
  return steps.flatMap(({ kind, isSkipped }) => {
    const rule = PRICE_RULES[kind]
    if (!rule || isSkipped) return []
    return [{ kind, title: NODE_SPECS[kind].title, ...rule(request) }]
  })
}
