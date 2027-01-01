import { ErrorMessage } from '~/components/ui/error_message'
import type { Estimate } from '~/lib/estimate'
import { formatCents } from '~/lib/format'

interface CostSummaryProps {
  estimate: Estimate
}

export function CostSummary({ estimate }: CostSummaryProps) {
  const { lines, totalCents, balance, remainingCents } = estimate
  const isShort = remainingCents < 0

  return (
    <>
      <table className="cost-table">
        <tbody>
          {lines.map((line) => (
            <tr key={line.kind}>
              <th scope="row">
                {line.title}
                <span className="muted">{line.detail}</span>
              </th>
              <td>{formatCents(line.cents)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="cost-total">
            <th scope="row">Total</th>
            <td>{formatCents(totalCents)}</td>
          </tr>
          <tr className="muted">
            <th scope="row">Balance{balance.isMock && ' (mock)'}</th>
            <td>{formatCents(balance.cents)}</td>
          </tr>
          <tr className="muted">
            <th scope="row">Balance after</th>
            <td>{formatCents(remainingCents)}</td>
          </tr>
        </tfoot>
      </table>
      {isShort && (
        <ErrorMessage
          message={`You need ${formatCents(-remainingCents)} more. Add credits in Tripo.`}
        />
      )}
      <p className="muted">Mock mode: you will not be charged.</p>
    </>
  )
}
