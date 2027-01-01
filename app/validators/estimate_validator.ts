import vine from '@vinejs/vine'
import {
  ANIMATION_PRESETS,
  MAX_ANIMATIONS,
  MAX_FACES,
  MAX_PROMPT_LENGTH,
  MODEL_VERSIONS,
  NODE_KIND,
} from '../../inertia/lib/pipeline.js'

const MAX_LINKS = 20
const MAX_NAME_LENGTH = 255
const MAX_URL_LENGTH = 2048

const nodeKind = () => vine.enum(Object.values(NODE_KIND))

export const estimateValidator = vine.compile(
  vine.object({
    links: vine
      .array(
        vine.object({
          source: nodeKind(),
          target: nodeKind(),
          targetHandle: vine.string().maxLength(MAX_NAME_LENGTH),
        })
      )
      .maxLength(MAX_LINKS),
    settings: vine.object({
      image: vine.object({
        url: vine.string().maxLength(MAX_URL_LENGTH),
        name: vine.string().maxLength(MAX_NAME_LENGTH),
      }),
      // The body parser turns an empty prompt into null.
      prompt: vine.object({ text: vine.string().maxLength(MAX_PROMPT_LENGTH).nullable() }),
      generate: vine.object({
        modelVersion: vine.enum(MODEL_VERSIONS),
        faceLimit: vine.number().withoutDecimals().range([1, MAX_FACES]),
      }),
      animate: vine.object({
        presets: vine.array(vine.enum(ANIMATION_PRESETS)).distinct().maxLength(MAX_ANIMATIONS),
      }),
    }),
  })
)
