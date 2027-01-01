import vine from '@vinejs/vine'
import {
  ANIMATION_PRESETS,
  MAX_PROMPT_LENGTH,
  MODEL_VERSIONS,
  NODE_KIND,
  STAGE,
} from '../../../inertia/lib/pipeline.js'

const MAX_LINKS = 20
const MAX_NAME_LENGTH = 255
const MAX_URL_LENGTH = 2048

const nodeKind = () => vine.enum(Object.values(NODE_KIND))
const modelSource = () =>
  vine.object({ modelId: vine.string().maxLength(MAX_NAME_LENGTH).nullable() })

/** Checks the shape only. planRun checks the limits, and only for the stage that runs. */
export const estimateValidator = vine.compile(
  vine.object({
    stage: vine.enum(Object.values(STAGE)),
    links: vine
      .array(
        vine.object({
          source: nodeKind(),
          target: nodeKind(),
          targetHandle: vine.string().maxLength(MAX_NAME_LENGTH),
        })
      )
      .maxLength(MAX_LINKS),
    finishedSteps: vine.array(nodeKind()).maxLength(Object.keys(NODE_KIND).length).optional(),
    settings: vine.object({
      image: vine.object({
        url: vine.string().maxLength(MAX_URL_LENGTH),
        name: vine.string().maxLength(MAX_NAME_LENGTH),
      }),
      // The body parser turns an empty prompt into null.
      prompt: vine.object({ text: vine.string().maxLength(MAX_PROMPT_LENGTH).nullable() }),
      generate: vine.object({
        modelVersion: vine.enum(MODEL_VERSIONS),
        faceLimit: vine.number().withoutDecimals(),
      }),
      modelSource: modelSource(),
      rigSource: modelSource(),
      animate: vine.object({
        presets: vine.array(vine.enum(ANIMATION_PRESETS)).distinct(),
      }),
    }),
  })
)
