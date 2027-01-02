import env from '#start/env'
import { test } from '@japa/runner'

const NOT_FOUND_STATUS = 404
const NOT_FOUND_COMPONENT = 'errors/not_found'

function getUrl(path: string): string {
  return `http://${env.get('HOST')}:${env.get('PORT')}${path}`
}

test.group('not found', () => {
  test('an unknown page shows the styled 404 page', async ({ assert }) => {
    const response = await fetch(getUrl('/no-such-page'), { headers: { Accept: 'text/html' } })
    const html = await response.text()
    assert.equal(response.status, NOT_FOUND_STATUS)
    assert.include(html, NOT_FOUND_COMPONENT)
    assert.notInclude(html, 'Youch')
  })

  test('an unknown API path still returns the JSON envelope', async ({ assert }) => {
    const response = await fetch(getUrl('/api/no-such-path'), {
      headers: { Accept: 'application/json' },
    })
    const body = (await response.json()) as { error: { code: string } }
    assert.equal(response.status, NOT_FOUND_STATUS)
    assert.equal(body.error.code, 'NOT_FOUND')
  })
})
