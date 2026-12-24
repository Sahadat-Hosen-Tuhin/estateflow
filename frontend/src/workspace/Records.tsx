import { useState } from 'react'
import { Download, ChevronDown } from 'lucide-react'
import { money, balance, photos, type Data, type Table, type Row } from './api'
import { commands, type Command } from './commands'
import Calendar from './Calendar'
const labels: Partial<Record<Table, string[]>> = {
  properties: ['category', 'mode', 'price'],
  contracts: ['mode', 'total', 'end'],
  leads: ['source', 'next', 'amount'],
  users: ['role', 'department', 'email'],
  payments: ['method', 'amount', 'reference'],
  expenses: ['amount'],
  tasks: ['priority', 'due'],
  leaves: ['type', 'start', 'end'],
  attendance: ['start', 'end', 'hours'],
  corrections: ['start', 'end'],
  activity: ['actor', 'ref'],
  customers: ['email'],
  extras: ['kind', 'amount', 'due'],
}
function download(headers: string[], rows: string[][]) {
  const escape = (s: string) =>
    '"' + (/^[\s]*[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"'
  const csv = [headers, ...rows]
    .map((row) => row.map(escape).join(','))
    .join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob(['\ufeff' + csv], { type: 'text/csv' }),
  )
  link.download = 'EstateFlow.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
export default function Records({
  db,
  table,
  branch,
  edit,
  from,
  to,
}: {
  db: Data
  table: Table
  branch: string
  edit: (c: Command) => void
  from: string
  to: string
}) {
  const [query, search] = useState(''),
    [status, filter] = useState(''),
    [page, go] = useState(0),
    [expanded, show] = useState(''),
    [board, toggle] = useState(false)
  const names = new Map(
    [
      ...db.owners,
      ...db.directory,
      ...db.customers,
      ...db.properties,
      ...db.contracts,
    ].map((r) => [r.id, r.name]),
  )
  const title = (r: Row) =>
    r.name ||
    r.title ||
    r.source ||
    names.get(r.user || '') ||
    names.get(r.contract || '') ||
    r.reference ||
    r.id
  const fields = labels[table] || []
  const headers = ['Record', 'Date', ...fields, 'Status']
  const values = (r: Row) => [
    title(r),
    r.date || '-',
    ...fields.map((k) => String(Reflect.get(r, k) ?? '-')),
    r.status || '-',
  ]
  const all = db[table]
  const rows = all.filter(
    (r) =>
      (!['attendance', 'leaves', 'corrections'].includes(table) ||
        !branch ||
        db.users.some((p) => p.id === r.user && p.branch === branch)) &&
      (!branch || !r.branch || r.branch === branch) &&
      (!status || r.status === status) &&
      (!['payments', 'expenses', 'activity', 'attendance', 'leads'].includes(
        table,
      ) ||
        (r.date >= from && r.date <= to)) &&
      [
        ...values(r),
        r.branch,
        names.get(r.agent || ''),
        names.get(r.unit || ''),
        r.id,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase()),
  )
  const selectedPage = Math.min(
    page,
    Math.max(0, Math.ceil(rows.length / 10) - 1),
  )
  const shown = rows.slice(selectedPage * 10, selectedPage * 10 + 10)
  const buttons = (r?: Row) =>
    commands(db, table, r).map((c) => (
      <button
        key={c.label}
        className={r ? 'chip' : 'primary'}
        onClick={() => edit(c)}
      >
        {c.label}
      </button>
    ))
  const statuses = [...new Set(all.map((r) => r.status).filter(Boolean))]
  const saved = db.properties.filter((p) =>
    db.extras.some(
      (r) => r.kind === 'Saved' && r.status === 'Pending' && r.unit === p.id,
    ),
  )
  const detail = (r: Row) => (
    <div className="grid gap-4 rounded-xl bg-[#f4f8f2] p-4 text-sm sm:grid-cols-2">
      {Object.entries(r)
        .filter(
          ([k, v]) =>
            !Array.isArray(v) &&
            typeof v !== 'object' &&
            !['expires'].includes(k),
        )
        .map(([k, v]) => (
          <div key={k} className="break-words">
            <span className="mr-2 text-xs font-semibold uppercase text-stone-500">
              {k}
            </span>
            {String(
              ([
                'user',
                'manager',
                'agent',
                'customer',
                'contract',
                'unit',
                'owner',
              ].includes(k)
                ? names.get(String(v))
                : null) ??
                v ??
                '-',
            )}
          </div>
        ))}
      {(r.dues ||
        r.reference ||
        ['Payroll', 'Document'].includes(r.kind || '')) && (
        <button
          className="chip"
          onClick={() =>
            download(
              ['Field', 'Value'],
              Object.entries(r).map(([k, v]) => [
                k,
                typeof v === 'object' ? JSON.stringify(v) : String(v),
              ]),
            )
          }
        >
          Download record
        </button>
      )}
      {table === 'properties' && Array.isArray(Reflect.get(r, 'history')) && (
        <span>
          Price history:{' '}
          {(Reflect.get(r, 'history') as Row[])
            .map((v: Row) => v.date + ' ' + money(v.price))
            .join(', ') || 'No changes'}
        </span>
      )}
      {table === 'users' &&
        Array.isArray(Reflect.get(r, 'history')) &&
        (Reflect.get(r, 'history') as Row[]).map((entry, i) => (
          <p key={i}>
            {entry.date} / {entry.title} / {entry.department} / {entry.status}
          </p>
        ))}
      {r.notes?.map((n, i) => (
        <p key={i} className="sm:col-span-2">
          {n}
        </p>
      ))}
      {r.dues && (
        <div className="sm:col-span-2">
          <b>Outstanding {money(balance(r))}</b>
          {r.dues.map((d, i) => (
            <div
              key={i}
              className="flex flex-wrap justify-between gap-2 border-b border-black/10 py-2"
            >
              <span>{d.date}</span>
              <span>
                {money(d.amount)} · Paid {money(d.paid)}
              </span>
              <b>{money(d.amount - d.paid)} due</b>
            </div>
          ))}
        </div>
      )}
    </div>
  )
  return (
    <div className="space-y-5">
      {table === 'extras' && saved.length > 0 && (
        <section className="panel">
          <h2 className="mb-3 font-semibold">Compare favorites</h2>
          <div className="flex gap-4 overflow-x-auto">
            {saved.map((p) => (
              <div key={p.id} className="min-w-44 text-sm">
                <img
                  alt=""
                  className="mb-2 h-24 w-44 rounded-lg object-cover"
                  src={photos[p.image || 0]}
                />
                <b>{p.name}</b>
                <p>
                  {p.beds} beds / {p.area} sq ft
                </p>
                {money(p.price)}
              </div>
            ))}
          </div>
        </section>
      )}
      {table === 'extras' && (
        <p className="text-sm text-stone-600">
          Create a request or expand a record to review its details and
          available actions.
        </p>
      )}
      <div className="flex flex-wrap gap-2">{buttons()}</div>
      {table === 'attendance' && (
        <Calendar
          db={
            branch
              ? { ...db, users: db.users.filter((r) => r.branch === branch) }
              : db
          }
        />
      )}
      {table === 'leaves' && (
        <div className="panel flex flex-wrap gap-6">
          {['Annual', 'Sick'].map((type, i) => (
            <p key={type}>
              {type} remaining ·{' '}
              <b>
                {(i ? 10 : 14) -
                  db.leaves
                    .filter(
                      (r) =>
                        r.user === db.me.id &&
                        r.type === type &&
                        r.status === 'Approved' &&
                        r.start?.startsWith(db.today.slice(0, 4)),
                    )
                    .reduce((n, r) => n + (r.dates?.length || 0), 0)}{' '}
                days
              </b>
            </p>
          ))}
        </div>
      )}
      <section className="panel">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <input
            className="min-w-0 flex-1"
            type="search"
            placeholder="Search records..."
            value={query}
            onChange={(e) => {
              search(e.target.value)
              go(0)
            }}
          />
          {!!statuses.length && (
            <select
              aria-label="Status"
              value={status}
              onChange={(e) => {
                filter(e.target.value)
                go(0)
              }}
            >
              <option value="">All statuses</option>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
          {['tasks', 'leads'].includes(table) && (
            <button className="chip" onClick={() => toggle(!board)}>
              {board ? 'List' : 'Board'}
            </button>
          )}
          <button
            className="chip"
            onClick={() => download(headers, rows.map(values))}
          >
            <Download size={14} /> CSV
          </button>
        </div>
        {board ? (
          <div className="flex gap-3 overflow-x-auto pb-4">
            {statuses.map((s) => (
              <div key={s} className="min-w-60 rounded-xl bg-[#eef4eb] p-3">
                <b>{s}</b>
                {rows
                  .filter((r) => r.status === s)
                  .map((r) => (
                    <div
                      key={r.id}
                      className="mt-3 grid gap-2 rounded-xl bg-white p-3 text-sm"
                    >
                      {title(r)}
                      <small>
                        {names.get(r.user || r.agent || '')} · {r.due || r.next}
                      </small>
                      {buttons(r)}
                    </div>
                  ))}
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="hidden grid-cols-[2fr_1fr_1fr_1fr] gap-3 border-b border-stone-200 py-3 text-xs font-medium uppercase tracking-wider text-stone-500 lg:grid">
              <span>Record</span>
              <span>Date</span>
              <span>Details</span>
              <span>Status</span>
            </div>
            {shown.map((r) => (
              <article
                key={r.id}
                className="border-b border-stone-200 py-2 last:border-0"
              >
                <button
                  className="grid w-full grid-cols-2 items-center gap-3 rounded-xl px-1 py-3 text-left text-sm hover:bg-stone-50 lg:grid-cols-[2fr_1fr_1fr_1fr]"
                  aria-expanded={expanded === r.id}
                  onClick={() => show(expanded === r.id ? '' : r.id)}
                >
                  <span className="flex min-w-0 flex-wrap items-center gap-3">
                    {table === 'properties' && (
                      <img
                        className="h-12 w-16 rounded-lg object-cover"
                        src={photos[r.image || 0]}
                        alt=""
                      />
                    )}
                    <span className="min-w-0 flex-1 break-words font-semibold">
                      {title(r)}
                      <small className="block font-normal text-stone-500">
                        {r.branch} {names.get(r.unit || r.agent || '')}{' '}
                        {r.duplicate ? '? Possible duplicate' : ''}
                      </small>
                    </span>
                  </span>
                  <span>{r.date}</span>
                  <span className="break-words">
                    {r.price
                      ? money(r.price)
                      : r.dues
                        ? money(balance(r)) + ' due'
                        : r.amount
                          ? money(r.amount)
                          : r.role ||
                            r.type ||
                            r.kind ||
                            r.due ||
                            r.next ||
                            r.start ||
                            r.actor ||
                            r.source ||
                            '-'}
                  </span>
                  <span className="flex items-center justify-between gap-1">
                    <span className="rounded-full bg-[#ebf5df] px-2 py-1 text-xs">
                      {table === 'properties' &&
                      !r.published &&
                      r.status === 'Available' &&
                      r.published !== undefined
                        ? 'Draft'
                        : r.status || 'View'}
                    </span>
                    <ChevronDown size={16} />
                  </span>
                </button>
                {expanded === r.id && (
                  <>
                    {detail(r)}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {buttons(r)}
                    </div>
                  </>
                )}
              </article>
            ))}
            <div className="mt-4 flex items-center justify-between text-xs">
              <span>{rows.length} records</span>
              <div className="flex gap-2">
                <button
                  className="chip"
                  disabled={!selectedPage}
                  onClick={() => go(selectedPage - 1)}
                >
                  Previous
                </button>
                <button
                  className="chip"
                  disabled={(selectedPage + 1) * 10 >= rows.length}
                  onClick={() => go(selectedPage + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
        {!rows.length && (
          <p className="py-10 text-center text-sm text-stone-500">
            No records here. Check your filters or start a new record.
          </p>
        )}
      </section>
    </div>
  )
}
