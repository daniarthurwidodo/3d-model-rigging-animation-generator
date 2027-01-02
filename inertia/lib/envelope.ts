/** Every API response is one of these two shapes. The HTTP status says which one. */
export interface SuccessEnvelope<T> {
  data: T
}

export const ERROR_CODE = {
  BAD_REQUEST: 'BAD_REQUEST',
  SESSION_EXPIRED: 'SESSION_EXPIRED',
  NOT_FOUND: 'NOT_FOUND',
  INVALID_REQUEST: 'INVALID_REQUEST',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  UPSTREAM_FAILED: 'UPSTREAM_FAILED',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const
export type ErrorCode = (typeof ERROR_CODE)[keyof typeof ERROR_CODE]

export interface ErrorDetail {
  field: string
  message: string
}

export interface ErrorEnvelope {
  error: {
    code: ErrorCode
    /** Safe to show to the user. */
    message: string
    /** One entry for each invalid field. Empty for other errors. */
    details: ErrorDetail[]
  }
}

export const GENERAL_ERROR_MESSAGE = 'Something went wrong. Try again.'

/** Returns the data of a success. Throws the message of a failure. */
export function unwrapEnvelope<T>(body: unknown): T {
  const envelope = (body ?? {}) as Partial<SuccessEnvelope<T> & ErrorEnvelope>
  if (envelope.data !== undefined) return envelope.data
  throw new Error(envelope.error?.message ?? GENERAL_ERROR_MESSAGE)
}
