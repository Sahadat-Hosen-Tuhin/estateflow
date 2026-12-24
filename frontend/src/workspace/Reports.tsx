import { money, type Data } from './api'
export default function Reports({
  db,
  branch,
  from,
  to,
}: {
  db: Data
  branch: string
  from: string
  to: string
}) {
  const ledger = db.payments.filter(
    (r) => r.status !== 'Reversed' && r.date >= from && r.date <= to,
  )
  return (
    <div className="space-y-5">
      {db.branches
        .filter((b) => !branch || b.id === branch)
        .map((b) => {
          const contracts = db.contracts.filter(
            (c) =>
              c.branch === b.id && !['Cancelled', 'Expired'].includes(c.status),
          )
          const rows = ledger.filter((r) => r.branch === b.id)
          const rent = rows
            .filter((r) =>
              contracts.some((c) => c.id === r.contract && c.mode === 'Rent'),
            )
            .reduce((n, r) => n + (r.amount || 0) - (r.deposit || 0), 0)
          const cash = rows.reduce(
            (n, r) => n + (r.amount || 0) - (r.deposit || 0),
            0,
          )
          const costs = db.expenses
            .filter((r) => r.branch === b.id && r.date >= from && r.date <= to)
            .reduce((n, r) => n + (r.amount || 0), 0)
          const budget = db.extras
            .filter(
              (r) =>
                r.branch === b.id &&
                r.kind === 'Budget' &&
                r.status === 'Approved' &&
                r.due &&
                r.due >= from &&
                r.due <= to,
            )
            .reduce((n, r) => n + (r.amount || 0), 0)
          const age = [0, 0, 0, 0]
          for (const c of contracts)
            for (const line of c.dues || []) {
              const days =
                (Date.parse(db.today) - Date.parse(line.date)) / 86400000
              age[days <= 0 ? 0 : days <= 30 ? 1 : days <= 60 ? 2 : 3] +=
                line.amount - line.paid
            }
          return (
            <section className="panel" key={b.id}>
              <h2 className="mb-5 text-xl font-semibold">{b.name}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries({
                  'Sales received': cash - rent,
                  'Rent received': rent,
                  Expenses: costs,
                  'Net cash': cash - costs,
                  'Approved budgets': budget,
                  'Budget remaining': budget - costs,
                }).map(([title, value]) => (
                  <p key={title} className="rounded-xl bg-stone-50 p-4 text-sm">
                    {title}
                    <b className="block text-xl">{money(value)}</b>
                  </p>
                ))}
              </div>
              <h3 className="mt-6 mb-3 font-semibold">Receivables today</h3>
              {[
                'Upcoming',
                '1-30 days overdue',
                '31-60 days overdue',
                'Over 60 days',
              ].map((title, i) => (
                <div
                  className="flex flex-wrap justify-between gap-2 border-t border-stone-100 py-3 text-sm"
                  key={title}
                >
                  <span>{title}</span>
                  <b>{money(age[i])}</b>
                </div>
              ))}
            </section>
          )
        })}
      <p className="text-xs text-stone-600">
        Collections exclude refundable deposits and reversed receipts. Net cash
        is collections less expenses for the period. Budget totals use the due
        date.
      </p>
    </div>
  )
}
