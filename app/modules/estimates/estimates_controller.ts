import type { HttpContext } from '@adonisjs/core/http'
import { createEstimate } from './estimate_service.js'
import { estimateValidator } from './estimate_validator.js'

export default class EstimatesController {
  async handle({ request }: HttpContext) {
    const { settings, ...run } = await request.validateUsing(estimateValidator)
    const prompt = { text: settings.prompt.text ?? '' }
    return createEstimate({ ...run, settings: { ...settings, prompt } })
  }
}
