const { randomUUID } = require('node:crypto')
const roles = [
  'Admin',
  'Manager',
  'HR',
  'Sales',
  'Employee',
  'Accountant',
  'Customer',
  'Tenant',
  'Owner',
  'Auditor',
  'Marketing',
  'Property',
]
const day = (date = new Date()) =>
  new Date(+date + 21600000).toISOString().slice(0, 10)
const shift = (date, n) =>
  new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10)
function month(date, n) {
  const d = new Date(date),
    num = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + n)
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate()
  d.setUTCDate(Math.min(last, num))
  return d.toISOString().slice(0, 10)
}
function ensure(ok, message = 'Permission denied', status = 403) {
  if (!ok) throw Object.assign(Error(message), { status })
}
function valid(ok, message = 'Check your entries') {
  ensure(ok, message, 422)
}
function add(db, table, row) {
  const item = { id: randomUUID(), date: day(), ...row }
  db[table].unshift(item)
  return item
}
const staff = (u) =>
  !['Owner', 'Customer', 'Tenant', 'Auditor'].includes(u.role)
const admin = (u) => u.role === 'Admin'
const same = (u, r) => admin(u) || u.branch === r.branch
const team = (u, r) =>
  admin(u) ||
  u.role === 'HR' ||
  u.id === r.id ||
  (u.role === 'Manager' && r.manager === u.id)
const can = (u, ...roles) => admin(u) || roles.includes(u.role)
function notify(db, user, title) {
  if (user) add(db, 'alerts', { user, title, status: 'Unread' })
}
function log(db, u, title, entity) {
  add(db, 'activity', {
    title,
    actor: u.name,
    branch: entity?.branch || u.branch,
    ref: entity?.id || u.id,
    time: new Date().toISOString(),
  })
}
module.exports = {
  roles,
  day,
  month,
  shift,
  ensure,
  valid,
  add,
  staff,
  admin,
  same,
  team,
  can,
  notify,
  log,
}
