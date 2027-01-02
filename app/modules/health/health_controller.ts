import type { HttpContext } from '@adonisjs/core/http'

export default class HealthController {
  handle({ response }: HttpContext) {
    return response.json({ data: { status: 'ok' } })
  }
}
