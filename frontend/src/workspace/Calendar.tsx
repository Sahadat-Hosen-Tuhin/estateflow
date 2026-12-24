import { useState } from 'react'
import type { Data } from './api'
const colors: Record<string, string> = {
  Present: 'bg-emerald-600',
  Late: 'bg-amber-400',
  Leave: 'bg-sky-500',
  Holiday: 'bg-violet-400',
  'Half-day': 'bg-teal-300',
  Absent: 'bg-stone-300',
  Missing: 'border border-stone-300',
  Weekend: 'bg-stone-100',
  Future: 'border border-dashed border-stone-200',
}
export default function Calendar({ db }: { db: Data }) {
  const [user, person] = useState(
      db.users.some((u) => u.id === db.me.id)
        ? db.me.id
        : db.users[0]?.id || '',
    ),
    [date, select] = useState(db.today),
    [annual, year] = useState(false)
  const month = date.slice(0, 7),
    prefix = annual ? date.slice(0, 4) : month
  const rows = db.attendance.filter((r) => r.user === user),
    map = new Map(rows.map((r) => [r.date, r]))
  const first = new Date(prefix + '-01' + (annual ? '-01' : ''))
  const offset = (first.getUTCDay() + 6) % 7
  const days: string[] = []
  for (
    const d = new Date(first);
    d.toISOString().startsWith(prefix);
    d.setUTCDate(d.getUTCDate() + 1)
  )
    days.push(d.toISOString().slice(0, 10))
  const status = (d: string) =>
    map.get(d)?.status ||
    (['02-21', '03-26', '12-16'].includes(d.slice(5))
      ? 'Holiday'
      : [5, 6].includes(new Date(d).getUTCDay())
        ? 'Weekend'
        : d > db.today
          ? 'Future'
          : 'Missing')
  const item = map.get(date)
  const correction = db.corrections.find(
    (r) => r.user === user && r.date === date,
  )
  const leave = db.leaves.find(
    (r) =>
      r.user === user && r.dates?.includes(date) && r.status === 'Approved',
  )
  return (
    <section className="panel">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <select
          aria-label="Staff member"
          value={user}
          onChange={(e) => person(e.target.value)}
        >
          {db.users.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <input
          aria-label="Month"
          type="month"
          value={month}
          onChange={(e) => {
            if (/^\d{4}-\d\d$/.test(e.target.value))
              select(e.target.value + '-01')
          }}
        />
        <button className="chip" onClick={() => year(!annual)}>
          {annual ? 'Month view' : 'Year heatmap'}
        </button>
      </div>
      <p className="mb-4 text-sm font-medium">
        {prefix} ·{' '}
        {rows
          .filter((r) => r.date.startsWith(prefix))
          .reduce((n, r) => n + (r.hours || 0), 0)
          .toFixed(1)}{' '}
        hours worked
      </p>
      <div className="overflow-x-auto p-1">
        {annual && (
          <div className="mb-2 flex w-[950px] justify-between pr-12 text-xs text-stone-500">
            {'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'
              .split(' ')
              .map((m) => (
                <span key={m}>{m}</span>
              ))}
          </div>
        )}
        <div
          className={
            annual
              ? 'grid w-max grid-flow-col grid-rows-7 gap-1'
              : 'grid grid-cols-7 gap-1'
          }
        >
          {!annual &&
            'Mon Tue Wed Thu Fri Sat Sun'.split(' ').map((d) => (
              <span className="text-center text-xs" key={d}>
                {d}
              </span>
            ))}
          {Array.from({ length: offset }, (_, i) => (
            <span key={i} />
          ))}
          {days.map((d, i) => (
            <button
              key={d}
              aria-label={d + ' ' + status(d)}
              title={d + ' ' + status(d)}
              onClick={() => select(d)}
              onKeyDown={(e) => {
                const step: Record<string, number> = {
                  ArrowLeft: annual ? -7 : -1,
                  ArrowRight: annual ? 7 : 1,
                  ArrowUp: annual ? -1 : -7,
                  ArrowDown: annual ? 1 : 7,
                }
                if (step[e.key]) {
                  e.preventDefault()
                  const cells =
                    e.currentTarget.parentElement?.querySelectorAll('button')
                  cells?.[i + step[e.key]]?.focus()
                }
              }}
              className={
                colors[status(d)] +
                ' ' +
                (annual
                  ? 'size-3.5 rounded-xs'
                  : 'h-10 rounded-lg text-xs ' +
                    (status(d) === 'Present' ? 'text-white' : '')) +
                (date === d ? ' ring-2 ring-black ring-offset-1' : '')
              }
            >
              {!annual && Number(d.slice(-2))}
            </button>
          ))}
        </div>
      </div>
      <div className="my-5 flex flex-wrap gap-3 text-xs">
        {Object.entries(colors).map(([k, c]) => (
          <span key={k}>
            <i className={'mr-1 inline-block size-3 rounded-sm ' + c} />
            {k} {days.filter((d) => status(d) === k).length}
          </span>
        ))}
      </div>
      <div aria-live="polite" className="rounded-xl bg-[#f2f7ee] p-4 text-sm">
        <b>
          {date} · {status(date)}
        </b>
        <p>
          Shift 09:00 · 18:00 · In {item?.start || '-'} · Out {item?.end || '-'}{' '}
          · {item?.hours ?? 0} h · OT {item?.overtime ?? 0} h
        </p>
      </div>
      {correction && (
        <p className="mt-3 text-sm">
          Correction: {correction.status} / {correction.note}{' '}
          {correction.reason}
        </p>
      )}
      {leave && (
        <p className="mt-3 text-sm">
          {leave.type} leave / {leave.note}
        </p>
      )}
    </section>
  )
}
