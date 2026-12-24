const { z } = require('zod')
const {
  ensure,
  valid,
  add,
  day,
  notify,
  roles,
  team,
  staff,
} = require('./core')
const text = z.string().trim().min(1).max(500)
const number = z.coerce.number().int().nonnegative().max(1e11)
const date = z.iso.date()
const email = z.email().max(160).toLowerCase()
const pick = (rows, id) => {
  const row = rows.find((r) => r.id === id)
  ensure(row, 'Record unavailable', 404)
  return row
}
const actions = {}
function register(name, allowed, schema, run) {
  actions[name] = (db, u, input) => {
    ensure(
      u.role === 'Admin' ||
        allowed.includes(u.role) ||
        (allowed === 'staff' && staff(u)) ||
        allowed === 'all',
    )
    return run(db, u, z.strictObject(schema).parse(input))
  }
}
register('markRead', 'all', { id: text }, (db, u, { id }) => {
  let item = db.alerts.find(
    (r) => r.id === id && r.user === u.id && r.date === day(),
  )
  if (!item) {
    item = pick(require('./access').scope(db, u).alerts, id)
    if (!db.alerts.includes(item)) db.alerts.unshift(item)
  }
  ensure(item.user === u.id)
  item.status = 'Read'
  return item
})
register('branch', [], { name: text }, (db, u, { name }) => {
  valid(
    !db.branches.some((b) => b.name.toLowerCase() === name.toLowerCase()),
    'Duplicate branch',
  )
  return add(db, 'branches', { id: name, name })
})
register(
  'employee',
  ['HR'],
  {
    id: text.optional(),
    name: text,
    email,
    branch: text,
    role: z.enum(roles),
    manager: z.string(),
    title: text,
    department: text,
    status: z.enum(['Active', 'Inactive']),
  },
  (db, u, data) => {
    const old = data.id ? pick(db.users, data.id) : null
    ensure(!old || old.id !== u.id)
    ensure(staff(data) && (!old || staff(old)))
    if (u.role === 'HR')
      ensure(data.role === 'Employee' && (!old || old.role === 'Employee'))
    pick(db.branches, data.branch)
    valid(
      !db.users.some((r) => r !== old && r.email === data.email),
      'Email already in use',
    )
    if (data.manager) {
      let head = pick(db.users, data.manager)
      valid(
        ['Admin', 'Manager'].includes(head.role) &&
          head.status === 'Active' &&
          (head.branch === data.branch || head.role === 'Admin'),
        'Select an active manager in this branch',
      )
      const seen = new Set([data.id])
      while (head) {
        valid(!seen.has(head.id), 'Reporting cycle')
        seen.add(head.id)
        head = db.users.find((r) => r.id === head.manager)
      }
    }
    if (old) {
      if (
        old.title !== data.title ||
        old.role !== data.role ||
        old.status !== data.status ||
        old.department !== data.department
      ) {
        old.history = [
          ...(old.history || []),
          {
            date: day(),
            title: old.title,
            role: old.role,
            status: old.status,
            department: old.department,
          },
        ]
      }
      if (
        old.status !== data.status ||
        old.role !== data.role ||
        old.branch !== data.branch
      )
        valid(
          !db.users.some((r) => r.manager === old.id && r.status === 'Active'),
          'Reassign direct reports first',
        )
      db.sessions = db.sessions.filter((r) => r.user !== old.id)
      return Object.assign(old, data)
    }
    return add(db, 'users', { ...data, id: 'EF' + (101 + db.users.length) })
  },
)
register('announce', ['HR'], { title: text, branch: text }, (db, u, data) => {
  pick(db.branches, data.branch)
  for (const r of db.users.filter((r) => staff(r) && r.branch === data.branch))
    notify(db, r.id, data.title)
  return add(db, 'announcements', data)
})
module.exports = { actions, register, text, number, date, email, pick }
