const CENTS_PER_DOLLAR = 100
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatCents(cents: number): string {
  return usd.format(cents / CENTS_PER_DOLLAR)
}
