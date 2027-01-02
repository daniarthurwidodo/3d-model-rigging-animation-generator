import type { HttpContext } from '@adonisjs/core/http'
import type { SuccessEnvelope } from '../../../inertia/lib/envelope.js'
import type { Estimate } from '../../../inertia/lib/estimate.js'
import { createEstimate } from './estimate_service.js'
import { estimateValidator } from './estimate_validator.js'

export default class EstimatesController {
  async handle({ request }: HttpContext): Promise<SuccessEnvelope<Estimate>> {
    const { settings, ...run } = await request.validateUsing(estimateValidator)
    const prompt = { text: settings.prompt.text ?? '' }
    return { data: await createEstimate({ ...run, settings: { ...settings, prompt } }) }
  }
}
