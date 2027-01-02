import { IncomingMessage } from 'node:http'
import { Socket } from 'node:net'
import { Exception } from '@adonisjs/core/exceptions'
import testUtils from '@adonisjs/core/services/test_utils'
import { errors as shieldErrors } from '@adonisjs/shield'
import { errors as vineErrors } from '@vinejs/vine'
import { test } from '@japa/runner'
import HttpExceptionHandler from '#exceptions/handler'
import { unwrapEnvelope } from '../../inertia/lib/envelope.js'

const SECRET = 'connect ECONNREFUSED 10.0.0.5'

async function respondTo(error: unknown, url = '/api/estimates') {
  const req = new IncomingMessage(new Socket())
  req.url = url
  req.method = 'POST'
  req.headers.accept = 'text/html'
  const ctx = await testUtils.createHttpContext({ req })
  await new HttpExceptionHandler().handle(error, ctx)
  return { status: ctx.response.getStatus(), body: ctx.response.getBody() }
}

test.group('API error envelope', () => {
  test('a business error keeps its status and message', async ({ assert }) => {
    const response = await respondTo(new Exception('Choose a model.', { status: 422 }))
    assert.deepEqual(response, {
      status: 422,
      body: { error: { code: 'INVALID_REQUEST', message: 'Choose a model.', details: [] } },
    })
  })

  test('a validation error lists the fields and uses the first message', async ({ assert }) => {
    const messages = [
      { field: 'stage', message: 'The stage field must be defined', rule: 'required' },
      { field: 'links', message: 'The links field must be defined', rule: 'required' },
    ]
    const response = await respondTo(new vineErrors.E_VALIDATION_ERROR(messages))
    assert.equal(response.status, 422)
    assert.deepEqual(response.body, {
      error: {
        code: 'VALIDATION_FAILED',
        message: 'The stage field must be defined',
        details: messages.map(({ field, message }) => ({ field, message })),
      },
    })
  })

  test('an expired token is an error, not a redirect', async ({ assert }) => {
    const { status, body } = await respondTo(new shieldErrors.E_BAD_CSRF_TOKEN())
    assert.equal(status, 403)
    assert.equal(body.error.code, 'SESSION_EXPIRED')
  })

  test('an unexpected error does not show its message', async ({ assert }) => {
    const { status, body } = await respondTo(new Error(SECRET))
    assert.equal(status, 500)
    assert.equal(body.error.code, 'INTERNAL_ERROR')
    assert.notInclude(JSON.stringify(body), SECRET)
  })

  test('a page outside the API does not use the envelope', async ({ assert }) => {
    const { status, body } = await respondTo(new Exception('Gone', { status: 404 }), '/nope')
    assert.equal(status, 404)
    assert.isString(body)
  })
})

test.group('unwrapEnvelope', () => {
  test('returns the data of a success', ({ assert }) => {
    assert.deepEqual(unwrapEnvelope({ data: { totalCents: 20 } }), { totalCents: 20 })
  })

  test('throws the message of a failure', ({ assert }) => {
    const body = { error: { code: 'INVALID_REQUEST', message: 'Choose a model.', details: [] } }
    assert.throws(() => unwrapEnvelope(body), 'Choose a model.')
  })

  test('throws a general message when the body is not an envelope', ({ assert }) => {
    for (const body of [null, 'text', {}, { error: 'bad' }, { error: {} }]) {
      assert.throws(() => unwrapEnvelope(body), 'Something went wrong. Try again.')
    }
  })
})
