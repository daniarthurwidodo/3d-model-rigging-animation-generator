import type { Link, NodeKind, PipelineSettings } from './pipeline.js'

export interface EstimateRequest {
  links: Link[]
  settings: PipelineSettings
}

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
