const { z } = require('zod')
const {
  add,
  notify,
  ensure,
  valid,
  staff,
  day,
  same,
  admin,
  shift,
} = require('./core')
const { register, pick, text, number, date } = require('./actions')

// Each type declares who can create and who can complete the next step.
const flows = {
  Payroll: ['HR', 'Admin', 'Approved'],
  Onboarding: ['HR', 'HR', 'Completed'],
  Promotion: ['HR', 'Admin', 'Approved'],
  Candidate: ['HR', 'HR', 'Hired'],
  Review: ['HR', 'HR', 'Filed'],
  Asset: ['HR', 'HR', 'Returned'],
  Milestone: ['Property Manager', 'Manager Property', 'Completed'],
  Handover: ['Property Manager', 'Manager', 'Delivered'],
  Repair: ['Tenant Manager Property', 'Manager Property', 'Closed'],
  Ticket: ['Tenant Customer Owner', 'Manager', 'Resolved'],
  Quote: ['Manager Accountant', 'Accountant Manager', 'Approved'],
  Vendor: ['Manager Accountant', 'Manager Accountant', 'Approved'],
  Document: ['Manager Property', 'Manager Property', 'Archived'],
  Campaign: ['Marketing', 'Admin', 'Published'],
  Article: ['Marketing', 'Admin', 'Published'],
  FAQ: ['Marketing', 'Admin', 'Published'],
  Testimonial: ['Marketing', 'Admin', 'Published'],
  Newsletter: ['Marketing', 'Admin Marketing', 'Confirmed'],
  Budget: ['Manager Accountant', 'Accountant Manager', 'Approved'],
  Appointment: ['Sales Customer Tenant', 'Manager Sales', 'Confirmed'],
  Saved: ['Customer Tenant', 'Customer Tenant', 'Removed'],
}
function allowed(roles, u) {
  return admin(u) || roles.split(' ').includes(u.role)
}
function kinds(u) {
  return Object.keys(flows).filter((k) => allowed(flows[k][0], u))
}
function visible(r, u) {
  if (
    r.kind === 'Vendor' &&
    u.role === 'Property' &&
    same(u, r) &&
    r.status === 'Approved'
  )
    return true
  if (r.kind === 'Saved') return u.id === r.creator
  if (
    r.creator === u.id ||
    admin(u) ||
    (r.user === u.id &&
      (!['Payroll', 'Review'].includes(r.kind) || r.status !== 'Pending'))
  )
    return true
  if (
    ['HR'].includes(u.role) &&
    ['Asset', 'Candidate', 'Review', 'Payroll'].includes(r.kind)
  )
    return true
  return (
    same(u, r) &&
    (allowed(flows[r.kind][1], u) ||
      (u.role === 'Auditor' &&
        ['Budget', 'Quote', 'Vendor', 'Campaign'].includes(r.kind)))
  )
}
function reviewable(r, u) {
  return (
    r.status === 'Pending' &&
    visible(r, u) &&
    allowed(flows[r.kind][1], u) &&
    (!['Payroll', 'Promotion', 'Quote', 'Budget'].includes(r.kind) ||
      (r.creator !== u.id && r.user !== u.id))
  )
}
register(
  'extra',
  'all',
  {
    kind: text,
    branch: text.optional(),
    title: text,
    note: text,
    due: date,
    amount: number.default(0),
    user: text.optional(),
    unit: text.optional(),
    bonus: number.default(0),
    deduction: number.default(0),
    email: z.email().optional(),
  },
  (db, u, d) => {
    ensure(kinds(u).includes(d.kind))
    if (d.branch) {
      ensure(admin(u) || d.branch === u.branch)
      pick(db.branches, d.branch)
    }
    const r = {
      ...d,
      branch: d.branch || u.branch,
      creator: u.id,
      status: 'Pending',
    }
    if (
      ['Payroll', 'Promotion', 'Onboarding', 'Asset', 'Review'].includes(d.kind)
    ) {
      const person = pick(db.users, d.user)
      valid(staff(person) && person.status === 'Active', 'Choose active staff')
      r.branch = person.branch
    } else valid(!d.user)
    if (
      [
        'Saved',
        'Milestone',
        'Handover',
        'Repair',
        'Appointment',
        'Document',
      ].includes(d.kind)
    ) {
      const unit = pick(db.properties, d.unit)
      if (u.role === 'Tenant' && d.kind === 'Repair')
        ensure(
          db.contracts.some(
            (c) =>
              c.unit === unit.id && c.client === u.id && c.status === 'Active',
          ),
        )
      else if (!staff(u)) ensure(unit.published && unit.status === 'Available')
      else ensure(same(u, unit))
      r.branch = unit.branch
      if (d.kind === 'Handover')
        valid(unit.status === 'Sold', 'Settle this unit first')
      if (d.kind === 'Saved')
        valid(
          !db.extras.some(
            (x) =>
              x.kind === 'Saved' &&
              x.creator === u.id &&
              x.unit === unit.id &&
              x.status === 'Pending',
          ),
          'Already saved',
        )
      if (d.kind === 'Document')
        r.version =
          1 +
          db.extras.filter(
            (x) =>
              x.kind === 'Document' && x.unit === d.unit && x.title === d.title,
          ).length
    } else valid(!d.unit)
    if (d.kind === 'Milestone') valid(d.amount <= 100, 'Use 0 to 100 percent')
    if (d.kind === 'Candidate')
      valid(
        d.email && !db.users.some((x) => x.email === d.email),
        'Provide a unique email',
      )
    if (d.kind === 'Asset')
      valid(
        !db.extras.some(
          (x) =>
            x.kind === 'Asset' &&
            x.title.toLowerCase() === d.title.toLowerCase() &&
            x.status === 'Pending',
        ),
        'Asset already assigned',
      )
    if (d.kind === 'Payroll') {
      const period = d.due.slice(0, 7)
      valid(
        !db.extras.some(
          (x) =>
            x.kind === 'Payroll' &&
            x.user === d.user &&
            x.due.startsWith(period),
        ),
        'Payroll already prepared',
      )
      r.base = d.amount
      r.overtime = Math.round(
        db.attendance
          .filter((x) => x.user === d.user && x.date.startsWith(period))
          .reduce((sum, x) => sum + (x.overtime || 0), 0) * 250,
      )
      r.commission = db.contracts
        .filter((x) => x.agent === d.user && x.closed?.startsWith(period))
        .reduce((n, c) => n + c.commission, 0)
      r.amount = d.amount + d.bonus + r.overtime + r.commission - d.deduction
      valid(r.amount >= 0, 'Negative salary')
    }
    for (const reviewer of db.users.filter((x) => reviewable(r, x)))
      notify(db, reviewer.id, 'Pending ' + d.kind + ' - ' + r.title)
    return add(db, 'extras', r)
  },
)
register(
  'inspection',
  ['Manager', 'Property'],
  { id: text, vendor: text, due: date },
  (db, u, d) => {
    const repair = pick(db.extras, d.id)
    ensure(
      repair.kind === 'Repair' &&
        repair.status === 'Pending' &&
        same(u, repair),
    )
    const vendor = pick(db.extras, d.vendor)
    valid(
      vendor.kind === 'Vendor' &&
        vendor.status === 'Approved' &&
        vendor.branch === repair.branch,
      'Approve a vendor in this branch first',
    )
    repair.vendor = vendor.title
    repair.due = d.due
    notify(db, repair.creator, 'Inspection scheduled - ' + d.due)
    return repair
  },
)
register(
  'resolve',
  'all',
  { id: text, note: text, cost: number.default(0) },
  (db, u, d) => {
    const r = pick(db.extras, d.id)
    ensure(reviewable(r, u))
    if (r.kind === 'Promotion') {
      const employee = pick(db.users, r.user)
      r.previousTitle = employee.title
      employee.title = r.title
    }
    if (r.kind === 'Candidate') {
      valid(
        !db.users.some((x) => x.email === r.email),
        'Employee already exists',
      )
      const manager = db.users.find(
        (x) => x.role === 'Manager' && x.branch === r.branch,
      )
      r.user = add(db, 'users', {
        id: 'EF' + (101 + db.users.length),
        name: r.title,
        email: r.email,
        branch: r.branch,
        role: 'Employee',
        manager: manager?.id || '',
        title: 'Associate',
        department: 'Operations',
        status: 'Active',
      }).id
    }
    if (r.kind === 'Repair' && d.cost) {
      add(db, 'expenses', {
        title: r.title,
        amount: d.cost,
        branch: r.branch,
        ref: r.id,
        unit: r.unit,
      })
    }
    if (r.kind === 'Quote')
      add(db, 'expenses', {
        title: r.title,
        amount: r.amount,
        branch: r.branch,
        ref: r.id,
      })
    if (r.kind === 'Milestone') valid(r.amount <= 100, 'Use 0 to 100 percent')
    r.status = flows[r.kind][2]
    r.resolution = d.note
    r.reviewer = u.id
    notify(db, r.creator, r.kind + ' - ' + r.status)
    if (r.user) notify(db, r.user, r.kind + ' - ' + r.status)
    return r
  },
)
function reminders(db, u, view) {
  const today = day(),
    soon = shift(today, 30)
  const reminders = []
  const push = (row, title, key) =>
    reminders.push({
      id: key + row.id + today,
      user: u.id,
      date: today,
      status: 'Unread',
      title,
    })
  for (const row of view.extras) {
    if (row.kind === 'Document' && row.status === 'Pending' && row.due <= soon)
      push(row, 'Document expiring - ' + row.title, 'document')
    if (
      row.kind === 'Appointment' &&
      row.status === 'Confirmed' &&
      row.due === today
    )
      push(row, 'Appointment today - ' + row.title, 'visit')
  }
  for (const t of view.tasks)
    if (t.status !== 'Done' && t.due < today)
      push(t, 'Overdue task - ' + t.title, 'task')
  for (const l of view.leads)
    if (l.next <= today && !['Booked', 'Lost', 'Won'].includes(l.status))
      push(l, 'Follow up - ' + l.name, 'lead')
  for (const c of view.contracts.filter((c) =>
    ['Confirmed', 'Active'].includes(c.status),
  )) {
    if (c.dues.some((d) => d.date <= today && d.amount > d.paid))
      push(c, 'Payment due - ' + c.name, 'due')
    if (c.status === 'Active' && c.end <= soon)
      push(c, 'Lease ending - ' + c.end, 'expiry')
  }
  return reminders.filter(
    (r) =>
      !db.alerts.some(
        (a) => a.user === u.id && a.id === r.id && a.date === today,
      ),
  )
}
module.exports = { kinds, visible, reviewable, reminders }
