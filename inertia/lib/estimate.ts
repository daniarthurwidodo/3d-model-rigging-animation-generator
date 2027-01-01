import type { NodeKind } from './pipeline.js'

export interface EstimateLine {
  kind: NodeKind
  title: string
  detail: string
  cents: number
}

export interface Balance {
  cents: number
  isMock: boolean
}

export interface Estimate {
  lines: EstimateLine[]
  totalCents: number
  balance: Balance
  remainingCents: number
}
