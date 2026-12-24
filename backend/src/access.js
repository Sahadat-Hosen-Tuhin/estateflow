const { kinds, visible, reviewable, reminders } = require('./extensions')
const { can, admin, staff, team, same, day } = require('./core')
const profile = ({ hash, ...rest }) => rest
function scope(db, u) {
  const branch = (r) => same(u, r)
  const people = db.users.filter((r) => team(u, r) && staff(r))
  const own = (r) => r.user === u.id
  const personnel = (r) => people.some((p) => p.id === r.user)
  const group = can(u, 'Manager', 'Auditor')
  const finance = can(u, 'Accountant', 'Auditor')
  const trade = group || finance || u.role === 'Property'
  const leads = db.leads.filter(
    (r) => branch(r) && (group || (u.role === 'Sales' && r.agent === u.id)),
  )
  const contracts = db.contracts.filter(
    (r) =>
      (branch(r) && (trade || (u.role === 'Sales' && r.agent === u.id))) ||
      r.client === u.id,
  )
  const properties = db.properties.filter(
    (r) =>
      (trade && branch(r)) ||
      r.owner === u.id ||
      (u.role !== 'Owner' &&
        (!trade || branch(r)) &&
        r.status === 'Available' &&
        r.published) ||
      contracts.some((c) => c.unit === r.id) ||
      db.extras.some(
        (x) =>
          x.kind === 'Saved' &&
          x.creator === u.id &&
          x.status === 'Pending' &&
          x.unit === r.id,
      ),
  )
  const customers = db.customers.filter(
    (r) => branch(r) && (trade || leads.some((l) => l.customer === r.id)),
  )
  const view = {
    owners: can(u, 'Manager', 'Property') ? db.owners || [] : [],
    me: profile(u),
    today: day(),
    branches: db.branches,
    users: people.map(profile),
    directory: !staff(u)
      ? []
      : db.users
          .filter(
            (r) =>
              r.status === 'Active' &&
              staff(r) &&
              (branch(r) || u.role === 'HR'),
          )
          .map(({ id, name, role, branch }) => ({ id, name, role, branch })),
    properties: properties.map((r) =>
      (trade && branch(r)) || r.owner === u.id ? r : listing(r),
    ),
    leads,
    customers,
    contracts,
    sources:
      u.role === 'Marketing'
        ? db.leads
            .filter(branch)
            .map(({ id, date, source, status, branch }) => ({
              id,
              date,
              source,
              status,
              branch,
            }))
        : [],
    payments: db.payments.filter((r) =>
      contracts.some((c) => c.id === r.contract),
    ),
    expenses: db.expenses.filter((r) => branch(r) && (finance || group)),
    attendance: db.attendance.filter(personnel),
    leaves: db.leaves.filter(personnel),
    corrections: db.corrections.filter(personnel),
    tasks: db.tasks.filter((r) => own(r) || (group && branch(r))),
    alerts: db.alerts.filter(own),
    announcements: staff(u) ? db.announcements.filter(branch) : [],
    activity: db.activity
      .filter((r) => branch(r) && can(u, 'Auditor'))
      .slice(0, 300),
    kinds: kinds(u),
    extras: db.extras
      .filter((r) => visible(r, u))
      .map((r) => ({ ...r, review: reviewable(r, u) })),
  }
  const computed = reminders(db, u, view)
  view.alerts = [...computed, ...view.alerts]
  if (u.role === 'Owner') {
    view.settlements = properties
      .filter((p) => p.owner === u.id)
      .map((p) => {
        const ids = db.contracts
          .filter((c) => c.unit === p.id && c.mode === 'Rent')
          .map((c) => c.id)
        return {
          name: p.name,
          status: p.status,
          amount:
            db.payments
              .filter(
                (r) => ids.includes(r.contract) && r.status !== 'Reversed',
              )
              .reduce((n, r) => n + r.amount - r.deposit, 0) -
            db.expenses
              .filter((r) => r.unit === p.id)
              .reduce((n, r) => n + r.amount, 0),
        }
      })
  }
  return view
}
function listing({
  id,
  name,
  category,
  branch,
  beds,
  baths,
  price,
  area,
  mode,
  launch,
  image,
  status,
  featured,
}) {
  return {
    id,
    name,
    category,
    branch,
    beds,
    baths,
    price,
    area,
    mode,
    launch,
    image,
    status,
    featured,
  }
}
module.exports = { scope, listing }
