import type { HttpContext } from '@adonisjs/core/http'
import { createEstimate } from '#services/estimate_service'
import { estimateValidator } from '#validators/estimate_validator'

export default class EstimatesController {
  async handle({ request }: HttpContext) {
    const { settings, ...run } = await request.validateUsing(estimateValidator)
    const prompt = { text: settings.prompt.text ?? '' }
    return createEstimate({ ...run, settings: { ...settings, prompt } })
  }
}
