import {
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from 'recharts'
import {
  ArrowUpRight,
  TrendingUp,
  Clock3,
  UsersRound,
  Building2,
} from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { balance, money, photos, type Table, type Data, type Row } from './api'

export default function Overview({
  db,
  open,
  branch,
  from,
  to,
}: {
  db: Data
  open: (t: Table) => void
  branch: string
  from: string
  to: string
}) {
  const reduced = useReducedMotion()
  const role = db.me.role
  const local = (r: Row) => !branch || r.branch === branch
  const period = (r: Row) => local(r) && r.date >= from && r.date <= to
  const stock = db.properties
    .filter(local)
    .filter((r) => r.status !== 'Archived')
  const deals = db.contracts
    .filter(local)
    .filter((r) => !['Expired', 'Cancelled'].includes(r.status))
  const leads = db.leads.filter(period)
  const tasks = db.tasks.filter(local).filter((r) => r.status !== 'Done')
  const rental = stock.filter((r) => r.mode === 'Rent')
  const payments = db.payments
    .filter(period)
    .filter((r) => r.status !== 'Reversed')
  const expenses = db.expenses.filter(period)
  const people = db.users.filter(local)
  const days = db.attendance.filter(
    (r) =>
      r.date >= from && r.date <= to && people.some((p) => p.id === r.user),
  )
  const cash = payments.reduce(
    (n, r) => n + (r.amount || 0) - (r.deposit || 0),
    0,
  )
  const costs = expenses.reduce((n, r) => n + (r.amount || 0), 0)
  const hours = days.reduce((n, r) => n + (r.hours || 0), 0)
  const sales = deals
    .filter((r) => r.closed && r.closed >= from && r.closed <= to)
    .reduce((n, r) => n + (r.total || 0), 0)
  const target = people.reduce((n, r) => n + (r.target || 0), 0)
  const waiting = db.leaves
    .concat(db.corrections)
    .filter(
      (r) => r.status === 'Pending' && people.some((p) => p.id === r.user),
    ).length
  const overdue = deals
    .flatMap((c) => c.dues || [])
    .filter((d) => d.date < db.today)
    .reduce((n, d) => n + d.amount - d.paid, 0)
  const due = deals.reduce((n, d) => n + balance(d), 0)
  const work = ['HR', 'Employee'].includes(role!)
  const pipeline = ['Sales', 'Marketing'].includes(role!)
  const owner = role === 'Owner',
    marketing = role === 'Marketing'
  const personal = ['Owner', 'Customer', 'Tenant'].includes(role!)
  const available = stock.filter((r) => r.status === 'Available')
  const ratio = (x: number, y: number) =>
    y ? Math.round((100 * x) / y) + '%' : '-'
  type Metric = [string, string | number, Table]
  const metrics: Metric[] = owner
    ? [
        ['Owned units', stock.length, 'properties'],
        [
          'Occupied',
          stock.filter((r) => r.status === 'Rented').length,
          'properties',
        ],
        [
          'Net owner income',
          money(db.settlements?.reduce((s, r) => s + (r.amount || 0), 0)),
          'properties',
        ],
        ['Requests', db.extras.length, 'extras'],
      ]
    : work
      ? [
          ['Employees', people.length, 'users'],
          ['Hours logged', hours.toFixed(1), 'attendance'],
          [
            'Leave requests',
            db.leaves.filter(
              (r) =>
                r.status === 'Pending' && people.some((p) => p.id === r.user),
            ).length,
            'leaves',
          ],
          ['Open tasks', tasks.length, 'tasks'],
        ]
      : pipeline
        ? [
            ['Leads', leads.length, 'leads'],
            [
              'Conversion',
              ratio(
                leads.filter((l) => l.status === 'Won').length,
                leads.length,
              ),
              'leads',
            ],
            marketing
              ? [
                  'Campaigns',
                  db.extras.filter((r) => r.kind === 'Campaign').length,
                  'extras',
                ]
              : ['Closed value', money(sales), 'contracts'],
            marketing
              ? ['Sources', new Set(leads.map((l) => l.source)).size, 'leads']
              : [
                  'Follow-ups due',
                  leads.filter(
                    (l) =>
                      l.next &&
                      l.next <= db.today &&
                      !['Won', 'Lost', 'Booked'].includes(l.status),
                  ).length,
                  'leads',
                ],
          ]
        : personal
          ? [
              ['Listings', stock.length, 'properties'],
              ['Agreements', deals.length, 'contracts'],
              ['Recorded payments', money(cash), 'payments'],
              ['Outstanding', money(due), 'contracts'],
            ]
          : [
              ['Collections', money(cash), 'payments'],
              ['Outstanding', money(due), 'contracts'],
              ['Available units', available.length, 'properties'],
              [
                'Occupancy',
                ratio(
                  rental.filter((r) => r.status === 'Rented').length,
                  rental.length,
                ),
                'properties',
              ],
            ]
  const daily = from.slice(0, 7) === to.slice(0, 7)
  const buckets = new Map<
    string,
    { label: string; value: number; secondary: number }
  >()
  const slot = (d: string) => buckets.get(d.slice(0, daily ? 10 : 7))
  if (from && to && from <= to) {
    for (
      const d = new Date(from);
      d.toISOString().slice(0, 10) <= to && buckets.size < 60;
    ) {
      const label = d.toISOString().slice(0, daily ? 10 : 7)
      buckets.set(label, { label, value: 0, secondary: 0 })
      if (daily) d.setUTCDate(d.getUTCDate() + 1)
      else {
        d.setUTCDate(1)
        d.setUTCMonth(d.getUTCMonth() + 1)
      }
    }
  }
  const records = work ? days : pipeline ? leads : payments
  for (const r of records) {
    const b = slot(r.date)
    if (!b) continue
    if (work) {
      b.value += r.hours || 0
      b.secondary += r.overtime || 0
    } else if (pipeline) {
      b.value++
      if (r.status === 'Won') b.secondary++
    } else if (deals.find((c) => c.id === r.contract)?.mode === 'Rent')
      b.secondary += (r.amount || 0) - (r.deposit || 0)
    else b.value += r.amount || 0
  }
  const series = work
    ? ['Hours', 'Overtime']
    : pipeline
      ? ['Inquiries', 'Won']
      : ['Sales', 'Rent']
  const groups = work
    ? ['Present', 'Late', 'Leave', 'Absent', 'Half-day']
    : pipeline
      ? ['New', 'Contacted', 'Visit', 'Offer', 'Won']
      : ['Available', 'Reserved', 'Sold', 'Rented']
  const distribution = work ? days : pipeline ? leads : stock
  const detail: Table = work ? 'attendance' : pipeline ? 'leads' : 'payments'
  return (
    <div className="space-y-5">
      {db.settlements && (
        <section className="panel">
          <h2 className="mb-4 font-semibold">
            Owner statement / rent less repairs
          </h2>
          {db.settlements
            .filter((r) => r.amount)
            .map((r) => (
              <p
                key={r.name}
                className="flex justify-between border-t border-stone-100 py-2 text-sm"
              >
                {r.name} <b>{money(r.amount)}</b>
              </p>
            ))}
        </section>
      )}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(([title, value, key], i) => {
          const Icon = [TrendingUp, Clock3, Building2, UsersRound][i]
          return (
            <button
              key={title}
              onClick={() => open(key)}
              className={
                'group min-w-0 rounded-3xl border border-black/5 p-4 text-left transition hover:-translate-y-1 hover:shadow-lg sm:p-5 ' +
                (!i ? 'bg-[#143f32] text-white' : 'bg-white')
              }
            >
              <span className="mb-6 flex items-center justify-between">
                <span
                  className={
                    'rounded-xl p-2 ' + (!i ? 'bg-white/15' : 'bg-[#eef6e9]')
                  }
                >
                  <Icon size={19} />
                </span>
                <ArrowUpRight size={17} />
              </span>
              <span className="block text-xs opacity-80">{title}</span>
              <strong className="mt-1 block break-words text-lg font-semibold tracking-tight sm:text-2xl">
                {value}
              </strong>
            </button>
          )
        })}
      </div>
      <div className={owner ? 'grid' : 'grid gap-5 xl:grid-cols-[1.8fr_1fr]'}>
        {!owner && (
          <section className="panel min-w-0">
            <button
              className="flex w-full justify-between text-left font-semibold"
              onClick={() => open(detail)}
            >
              {work
                ? 'Time at work'
                : pipeline
                  ? 'Lead performance'
                  : 'Cash collections · BDT'}
              <ArrowUpRight size={18} />
            </button>
            <div className="mt-4 flex gap-5 text-xs">
              {series.map((s, i) => (
                <span key={s}>
                  <i
                    className={
                      'mr-2 inline-block size-2 rounded-full ' +
                      (i ? 'bg-[#99c158]' : 'bg-[#21765c]')
                    }
                  />
                  {s}
                </span>
              ))}
            </div>
            {records.length ? (
              <div className="mt-5 h-56">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <AreaChart
                    data={[...buckets.values()]}
                    margin={{ left: -12, right: 12, top: 6 }}
                  >
                    <defs>
                      <linearGradient id="green" x1="0" y1="0" x2="0" y2="1">
                        <stop stopColor="#21765c" stopOpacity=".25" />
                        <stop
                          offset="100%"
                          stopColor="#21765c"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      vertical={false}
                      strokeDasharray="4 5"
                      stroke="#e6ede6"
                    />
                    <XAxis
                      dataKey="label"
                      tickFormatter={(s) => (daily ? s.slice(-2) : s.slice(2))}
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                    />
                    <YAxis
                      tickFormatter={(n) =>
                        Intl.NumberFormat('en', { notation: 'compact' }).format(
                          n,
                        )
                      }
                      fontSize={11}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip contentStyle={{ borderRadius: 14 }} />
                    {series.map((s, i) => (
                      <Area
                        key={s}
                        type="monotone"
                        dataKey={i ? 'secondary' : 'value'}
                        name={s}
                        stroke={i ? '#99c158' : '#21765c'}
                        strokeWidth={2.5}
                        fill={i ? 'transparent' : 'url(#green)'}
                        animationDuration={550}
                        isAnimationActive={!reduced}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-16 text-sm">No activity in this period.</p>
            )}
          </section>
        )}
        <section className="panel">
          <h3 className="mb-6 font-semibold">
            {work ? 'Attendance' : pipeline ? 'Pipeline' : 'Inventory today'}
          </h3>
          {groups.map((s, i) => {
            const n = distribution.filter((r) => r.status === s).length
            return (
              <button
                key={s}
                className="mb-4 block w-full text-sm"
                onClick={() =>
                  open(work ? 'attendance' : pipeline ? 'leads' : 'properties')
                }
              >
                <span className="mb-2 flex justify-between">
                  {s}
                  <b>{n}</b>
                </span>
                <span className="block h-2 rounded-full bg-stone-100">
                  <span
                    className={
                      'block h-2 rounded-full ' +
                      [
                        'bg-emerald-700',
                        'bg-amber-400',
                        'bg-sky-500',
                        'bg-violet-400',
                        'bg-teal-300',
                      ][i]
                    }
                    style={{ width: ratio(n, distribution.length) }}
                  />
                </span>
              </button>
            )
          })}
        </section>
      </div>
      {!personal && !work && !marketing && (
        <section className="panel flex flex-wrap gap-x-8 gap-y-4 text-sm">
          {pipeline ? (
            <>
              <span>
                Closed <b>{money(sales)}</b>
              </span>
              <span>
                Monthly target <b>{money(target)}</b>
              </span>
              <span>
                Commission estimate <b>{money(Math.round(sales / 100))}</b>
              </span>
            </>
          ) : (
            <>
              <span>
                Expenses <b>{money(costs)}</b>
              </span>
              <span>
                Net cash <b>{money(cash - costs)}</b>
              </span>
              <span>
                Overdue <b>{money(overdue)}</b>
              </span>
              <span>
                Sales <b>{money(sales)}</b>
              </span>
              <span>
                Monthly target <b>{money(target)}</b>
              </span>
            </>
          )}
        </section>
      )}
      {['Admin', 'Manager'].includes(role!) && (
        <section className="panel grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <button className="text-left text-sm" onClick={() => open('leads')}>
            Lead conversion{' '}
            <b>
              {ratio(
                leads.filter((r) => r.status === 'Won').length,
                leads.length,
              )}
            </b>
          </button>
          <button
            className="text-left text-sm"
            onClick={() => open('attendance')}
          >
            Hours logged <b>{hours.toFixed(1)}</b>
          </button>
          <button className="text-left text-sm" onClick={() => open('leaves')}>
            Leave & corrections <b>{waiting} pending</b>
          </button>
          <button className="text-left text-sm" onClick={() => open('tasks')}>
            Open tasks <b>{tasks.length}</b>
          </button>
        </section>
      )}
      {pipeline && (
        <section className="panel flex flex-wrap gap-6 text-sm">
          {[...new Set(leads.map((r) => r.source))].map((source) => (
            <span key={source}>
              {source}{' '}
              <b>{leads.filter((r) => r.source === source).length} leads</b>
            </span>
          ))}
        </section>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel">
          <h3 className="mb-4 font-semibold">
            {work ? 'My team' : 'Property spotlight'}
          </h3>
          {(work ? people : stock).slice(0, 3).map((r) => (
            <button
              className="flex w-full items-center gap-3 border-t border-black/5 py-3 text-left text-sm"
              key={r.id}
              onClick={() => open(work ? 'users' : 'properties')}
            >
              {work ? (
                <span className="grid size-10 place-items-center rounded-full bg-[#daf2c8]">
                  {r.name?.[0]}
                </span>
              ) : (
                <img
                  src={photos[r.image || 0]}
                  alt=""
                  className="h-12 w-16 rounded-xl object-cover"
                />
              )}
              <span className="flex-1 font-semibold">
                {r.name}
                <small className="block font-normal text-stone-500">
                  {r.branch} · {r.role || r.status}
                </small>
              </span>
              <ArrowUpRight size={16} />
            </button>
          ))}
        </section>
        <section className="panel">
          <h3 className="mb-4 font-semibold">Your briefing</h3>
          {[
            ...db.alerts.filter((a) => a.status === 'Unread'),
            ...tasks,
            ...db.announcements,
            ...db.activity,
          ]
            .slice(0, 5)
            .map((r) => (
              <p key={r.id} className="border-t border-black/5 py-3 text-sm">
                <span className="mr-2 inline-block size-2 rounded-full bg-emerald-600" />
                {r.title}{' '}
                <small className="text-stone-500">{r.due || r.date}</small>
              </p>
            ))}
        </section>
      </div>
    </div>
  )
}
