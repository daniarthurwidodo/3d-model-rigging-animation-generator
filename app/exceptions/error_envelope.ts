import type { HttpError } from '@adonisjs/core/types/http'
import {
  ERROR_CODE,
  GENERAL_ERROR_MESSAGE,
  type ErrorCode,
  type ErrorDetail,
  type ErrorEnvelope,
} from '../../inertia/lib/envelope.js'

const HTTP_SERVER_ERROR = 500
const VALIDATION_ERROR = 'E_VALIDATION_ERROR'
const CSRF_ERROR = 'E_BAD_CSRF_TOKEN'
const SESSION_EXPIRED_MESSAGE = 'Your session expired. Reload the page.'

const STATUS_CODES: Record<number, ErrorCode> = {
  404: ERROR_CODE.NOT_FOUND,
  422: ERROR_CODE.INVALID_REQUEST,
  502: ERROR_CODE.UPSTREAM_FAILED,
}

function createEnvelope(
  code: ErrorCode,
  message: string,
  details: ErrorDetail[] = []
): ErrorEnvelope {
  return { error: { code, message, details } }
}

function createValidationEnvelope(error: HttpError): ErrorEnvelope {
  const messages = (error.messages ?? []) as ErrorDetail[]
  const details = messages.map(({ field, message }) => ({ field, message }))
  return createEnvelope(ERROR_CODE.VALIDATION_FAILED, details[0]?.message ?? error.message, details)
}

export function createErrorEnvelope(error: HttpError): ErrorEnvelope {
  if (error.code === VALIDATION_ERROR) return createValidationEnvelope(error)
  if (error.code === CSRF_ERROR) {
    return createEnvelope(ERROR_CODE.SESSION_EXPIRED, SESSION_EXPIRED_MESSAGE)
  }
  const code = STATUS_CODES[error.status]
  if (code) return createEnvelope(code, error.message)
  // An unexpected error can hold internal details, so its message stays in the server log.
  if (error.status >= HTTP_SERVER_ERROR) {
    return createEnvelope(ERROR_CODE.INTERNAL_ERROR, GENERAL_ERROR_MESSAGE)
  }
  return createEnvelope(ERROR_CODE.BAD_REQUEST, error.message)
}
