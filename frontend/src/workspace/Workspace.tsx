import Reports from './Reports'
import { useEffect, useState, useCallback } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Bell,
  LogOut,
  Menu,
  RefreshCw,
  X,
  LayoutGrid,
  Building2,
  Users,
  CalendarDays,
  Wallet,
  ClipboardList,
  Dot,
} from 'lucide-react'
import { api, type Data } from './api'
import Login from './Login'
import Overview from './Overview'
import Records from './Records'
import Editor from './Editor'
import type { Command } from './commands'
import LoginSkeleton from './LoginSkeleton'
import WorkspaceSkeleton from './WorkspaceSkeleton'

const pages = {
  overview: 'Overview',
  reports: 'Reports',
  properties: 'Properties',
  leads: 'Lead pipeline',
  customers: 'Customers',
  contracts: 'Sales & rentals',
  payments: 'Receipts',
  expenses: 'Expenses',
  users: 'People',
  attendance: 'Attendance',
  corrections: 'Corrections',
  leaves: 'Leave',
  tasks: 'Tasks',
  announcements: 'Notices',
  branches: 'Branches',
  alerts: 'Notifications',
  activity: 'Activity log',
  extras: 'Operations',
}
type Page = keyof typeof pages
function allowed(db: Data) {
  const role = db.me.role!
  const items: Page[] = ['overview', 'properties']
  if (['Admin', 'Manager', 'Sales', 'Auditor'].includes(role))
    items.push('leads', 'customers')
  if (
    [
      'Admin',
      'Manager',
      'Sales',
      'Accountant',
      'Auditor',
      'Property',
      'Customer',
      'Tenant',
    ].includes(role)
  )
    items.push('contracts', 'payments')
  if (['Admin', 'Manager', 'Auditor', 'Accountant'].includes(role))
    items.push('expenses', 'reports')
  if (!['Customer', 'Tenant', 'Owner', 'Auditor'].includes(role))
    items.push(
      'users',
      'attendance',
      'corrections',
      'leaves',
      'tasks',
      'announcements',
    )
  if (role === 'Admin') items.push('branches')
  if (['Admin', 'Auditor'].includes(role)) items.push('activity')
  if (db.kinds.length || db.extras.length) items.push('extras')
  if (role === 'Marketing') items.push('leads')
  items.push('alerts')
  return items
}
const icons = {
  overview: LayoutGrid,
  properties: Building2,
  users: Users,
  attendance: CalendarDays,
  payments: Wallet,
  tasks: ClipboardList,
  alerts: Bell,
}
function readDate(key: string) {
  const value = new URLSearchParams(location.search).get(key) || ''
  return /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value))
    ? value
    : ''
}
export default function Workspace() {
  const [db, set] = useState<Data>(),
    [login, signIn] = useState(false),
    [loading, setLoading] = useState<'login' | 'workspace' | null>('login'),
    [error, fail] = useState(''),
    [menu, toggle] = useState(false)
  const [cmd, edit] = useState<Command>(),
    [page, nav] = useState<Page>(
      () =>
        (new URLSearchParams(location.search).get('view') as Page) ||
        'overview',
    ),
    [branch, choose] = useState(
      () => new URLSearchParams(location.search).get('branch') || '',
    ),
    [start, from] = useState(() => readDate('from')),
    [end, to] = useState(() => readDate('to'))
  const [saved, notice] = useState(false)
  const reduced = useReducedMotion()
  const refresh = useCallback(async () => {
    try {
      const data = await api<Data>('workspace')
      if (data.me.role === 'Marketing') data.leads = data.sources
      choose((current) =>
        ['Admin', 'HR'].includes(data.me.role!) &&
        data.branches.some((b) => b.id === current)
          ? current
          : '',
      )
      set(data)
      signIn(false)
      fail('')
    } catch (e) {
      if ((e as Error).message.match(/sign in|expired/i)) {
        set(undefined)
        signIn(true)
        edit(undefined)
        nav('overview')
        choose('')
        from('')
        to('')
      } else fail((e as Error).message)
    } finally {
      setLoading(null)
    }
  }, [])
  useEffect(() => {
    const timer = setTimeout(refresh, 0)
    return () => clearTimeout(timer)
  }, [refresh])
  useEffect(() => {
    if (!db) return
    const id = setInterval(() => {
      if (!document.hidden) void refresh()
    }, 60000)
    return () => clearInterval(id)
  }, [db, refresh])
  useEffect(() => {
    if (saved) {
      const id = setTimeout(() => notice(false), 3000)
      return () => clearTimeout(id)
    }
  }, [saved])
  useEffect(() => {
    if (!db) return
    const params = new URLSearchParams()
    if (page !== 'overview' && allowed(db).includes(page))
      params.set('view', page)
    if (branch) params.set('branch', branch)
    if (start) params.set('from', start)
    if (end) params.set('to', end)
    history.replaceState(
      null,
      '',
      location.pathname + (params.size ? '?' + params : ''),
    )
  }, [page, branch, start, end, db])
  if (login)
    return (
      <Login
        onLogin={async () => {
          setLoading('workspace')
          signIn(false)
          await refresh()
        }}
      />
    )
  if (loading === 'login') return <LoginSkeleton />
  if (loading === 'workspace' || (!db && !error))
    return <WorkspaceSkeleton />
  if (!db)
    return (
      <main className="grid min-h-svh place-content-center gap-3 bg-[#f4f9ef]">
        <p role="alert">{error}</p>
        <button onClick={refresh}>Retry</button>
        <a href="/">Return home</a>
      </main>
    )
  const u = db.me
  const open = (p: Page) => {
    nav(p)
    toggle(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const since = start || db.today.slice(0, 8) + '01',
    until = end || db.today
  const unread = db.alerts.filter((r) => r.status === 'Unread').length
  const tabs = allowed(db),
    active = tabs.includes(page) ? page : 'overview'
  return (
    <div className="workspace min-h-svh bg-[#f3f6f1] text-[#19332b] lg:pl-60">
      {menu && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => toggle(false)}
        />
      )}
      <aside
        className={
          'fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-[#102f27] p-4 text-white transition-transform lg:translate-x-0 ' +
          (menu ? 'translate-x-0' : '-translate-x-full max-lg:invisible')
        }
      >
        <div className="flex items-center justify-between p-3">
          <a href="/" className="text-xl font-bold tracking-tight">
            EstateFlow<span className="text-lime-300">.</span>
          </a>
          <button className="lg:hidden" onClick={() => toggle(false)}>
            <X />
          </button>
        </div>
        <div className="my-4 rounded-xl border border-white/15 bg-white/5 p-3 text-xs">
          <span className="text-lime-200">Demo</span> · {u.branch}
          <p className="mt-1 font-semibold">{u.role} workspace</p>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {tabs.map((p) => {
            const Icon = icons[p as keyof typeof icons] || Dot
            return (
              <button
                key={p}
                onClick={() => open(p)}
                aria-current={active === p ? 'page' : undefined}
                className={
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ' +
                  (active === p
                    ? 'bg-[#d6f4bd] font-semibold text-[#163c30]'
                    : 'text-white/85 hover:bg-white/10')
                }
              >
                <Icon size={17} />
                {pages[p]}
              </button>
            )
          })}
        </nav>
        <button
          className="mt-3 flex items-center gap-2 border-t border-white/10 p-3 text-sm"
          onClick={async () => {
            try {
              await api('auth/logout', {}, db.csrf)
              window.location.replace('/')
            } catch (e) {
              fail((e as Error).message)
            }
          }}
        >
          <LogOut size={16} /> Sign out
        </button>
      </aside>
      <main className="mx-auto max-w-[1560px] p-4 sm:p-7 xl:p-10">
        <header className="mb-7 flex items-center gap-3">
          <button
            aria-label="Menu"
            className="lg:hidden"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-stone-500">
              {u.role} /{' '}
              {db.preview
                ? 'Temporary preview - resets on restart'
                : 'Atlas demo'}
            </p>
            <h1 className="truncate text-xl font-semibold tracking-tight sm:text-3xl">
              {active === 'overview'
                ? 'Hello, ' + (u.role === 'Admin' ? u.name : u.name?.split(' ')[0])
                : pages[active]}
            </h1>
          </div>
          <button aria-label="Refresh" className="chip" onClick={refresh}>
            <RefreshCw size={16} />
          </button>
          <button
            className="chip"
            aria-label="Notifications"
            onClick={() => open('alerts')}
          >
            <Bell size={16} />
            {unread}
          </button>
          <span className="hidden size-10 place-items-center rounded-full bg-[#d4eecd] text-sm font-semibold sm:grid">
            {u.name
              ?.split(' ')
              .map((n) => n[0])
              .join('')}
          </span>
        </header>
        {error && (
          <p role="alert" className="mb-3 text-red-800">
            {error}
          </p>
        )}
        {saved && (
          <p
            role="status"
            className="fixed right-5 bottom-5 z-30 rounded-xl bg-emerald-950 px-5 py-3 text-white"
          >
            Changes saved
          </p>
        )}
        <div className="mb-5 flex flex-wrap gap-2">
          {['Admin', 'HR'].includes(u.role!) && (
            <select
              aria-label="Branch"
              value={branch}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">All branches</option>
              {db.branches.map((b) => (
                <option key={b.id}>{b.name}</option>
              ))}
            </select>
          )}
          {[
            'overview',
            'reports',
            'payments',
            'expenses',
            'activity',
            'attendance',
            'leads',
          ].includes(active) && (
            <>
              <input
                type="date"
                aria-label="From"
                value={since}
                max={until}
                onChange={(e) => from(e.target.value)}
              />
              <input
                type="date"
                aria-label="To"
                min={since}
                value={until}
                onChange={(e) => to(e.target.value)}
              />
              <button
                className="chip"
                onClick={() => {
                  from(db.today.slice(0, 4) + '-01-01')
                  to(db.today)
                }}
              >
                This year
              </button>
              <button
                className="chip"
                onClick={() => {
                  from('')
                  to('')
                  choose('')
                }}
              >
                Reset
              </button>
            </>
          )}
        </div>
        <motion.div
          key={active}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.27 }}
        >
          {active === 'reports' ? (
            <Reports db={db} branch={branch} from={since} to={until} />
          ) : active === 'overview' ? (
            <Overview
              db={db}
              open={open}
              branch={branch}
              from={since}
              to={until}
            />
          ) : (
            <Records
              key={active + branch + since + until}
              db={db}
              table={active}
              branch={branch}
              edit={edit}
              from={since}
              to={until}
            />
          )}
        </motion.div>
      </main>
      {cmd && (
        <Editor
          cmd={cmd}
          csrf={db.csrf}
          close={() => edit(undefined)}
          saved={() => {
            edit(undefined)
            notice(true)
            void refresh()
          }}
        />
      )}
    </div>
  )
}
