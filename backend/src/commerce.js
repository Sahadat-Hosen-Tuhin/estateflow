const { z } = require('zod')
const { register, pick, text, email, number, date } = require('./actions')
const {
  add,
  valid,
  ensure,
  same,
  can,
  day,
  month,
  notify,
  log,
} = require('./core')
const managers = ['Manager', 'Property'],
  agents = ['Sales', 'Manager'],
  money = number.positive()
function local(rows, u, id) {
  const row = pick(rows, id)
  ensure(same(u, row))
  return row
}
const property = {
  owner: text,
  name: text,
  branch: text,
  category: z.enum(['Apartment', 'House', 'Villa', 'Office']),
  mode: z.enum(['Buy', 'Rent']),
  price: money,
  beds: number.max(20),
  baths: number.max(20),
  area: number.positive(),
  image: number.max(3),
  project: text,
  building: text,
  floor: text,
  amenities: text,
  address: text,
  featured: z.boolean(),
  launch: z.boolean(),
}
register(
  'property',
  managers,
  { ...property, id: text.optional() },
  (db, u, d) => {
    ensure(same(u, d))
    pick(db.branches, d.branch)
    pick(db.owners, d.owner)
    valid(
      !db.properties.some(
        (p) => p.id !== d.id && p.name.toLowerCase() === d.name.toLowerCase(),
      ),
      'Duplicate unit name',
    )
    if (d.id) {
      const p = local(db.properties, u, d.id)
      valid(
        p.status === 'Available' && p.branch === d.branch,
        'Only available units in the same branch can be edited',
      )
      if (d.price !== p.price) p.history.push({ date: day(), price: p.price })
      return Object.assign(p, d, { published: false })
    }
    return add(db, 'properties', {
      ...d,
      published: false,
      status: 'Available',
      history: [],
    })
  },
)
register('publish', [], { id: text }, (db, u, d) => {
  const p = pick(db.properties, d.id)
  valid(p.status === 'Available')
  p.published = !p.published
  return p
})
register('archive', managers, { id: text }, (db, u, d) => {
  const p = local(db.properties, u, d.id)
  valid(p.status === 'Available')
  p.published = false
  p.status = 'Archived'
  return p
})
const inquiry = {
  name: text,
  email,
  phone: z.string().max(24),
  unit: text,
  note: text,
}
function capture(db, d, source, agent) {
  const p = pick(db.properties, d.unit)
  valid(p.status === 'Available' && p.published, 'Listing unavailable')
  const duplicate = db.customers.some(
    (c) =>
      c.email === d.email ||
      (d.phone && c.phone.replace(/\D/g, '') === d.phone.replace(/\D/g, '')),
  )
  const customer = add(db, 'customers', {
    name: d.name,
    email: d.email,
    phone: d.phone,
    branch: p.branch,
  })
  const lead = add(db, 'leads', {
    ...d,
    source,
    agent,
    branch: p.branch,
    customer: customer.id,
    duplicate: Boolean(duplicate),
    status: 'New',
    notes: [d.note],
  })
  for (const m of db.users.filter(
    (m) => m.role === 'Manager' && m.branch === p.branch,
  ))
    notify(db, m.id, 'New inquiry · ' + p.name)
  return lead
}
register('inquiry', ['Visitor'], inquiry, (db, u, d) => {
  const lead = capture(db, d, 'Website', '')
  log(db, { name: 'Website' }, 'Inquiry', lead)
  return lead
})
register('lead', agents, { ...inquiry, source: text }, (db, u, d) => {
  local(db.properties, u, d.unit)
  return capture(db, d, d.source, u.role === 'Sales' ? u.id : '')
})
register(
  'customer',
  agents,
  {
    id: text,
    name: text,
    email,
    phone: z.string().max(24),
    budget: number,
    preferences: text,
  },
  (db, u, d) => {
    const row = local(db.customers, u, d.id)
    const linked = db.leads.filter((l) => l.customer === d.id)
    ensure(can(u, 'Manager') || linked.some((l) => l.agent === u.id))
    for (const lead of linked)
      Object.assign(lead, { name: d.name, email: d.email, phone: d.phone })
    return Object.assign(row, d)
  },
)
register('assign', ['Manager'], { id: text, agent: text }, (db, u, d) => {
  const l = local(db.leads, u, d.id),
    a = pick(db.users, d.agent)
  valid(
    a.branch === l.branch && a.role === 'Sales' && a.status === 'Active',
    'Choose an active sales agent in this branch',
  )
  l.agent = d.agent
  notify(db, a.id, 'Lead assigned · ' + l.name)
  return l
})
function owned(db, u, id) {
  const l = local(db.leads, u, id)
  ensure(u.role !== 'Sales' || l.agent === u.id)
  return l
}
register(
  'follow',
  agents,
  {
    id: text,
    status: z.enum(['Contacted', 'Visit', 'Offer', 'Lost']),
    note: text,
    next: date,
    amount: number,
  },
  (db, u, d) => {
    const l = owned(db, u, d.id)
    valid(
      !['Won', 'Booked'].includes(l.status) &&
        (!['Offer'].includes(d.status) || d.amount > 0),
      'Enter a positive offer on an open lead',
    )
    l.offerBy = u.id
    l.notes.push(d.status + ' · ' + d.note + ' · ' + d.amount)
    return Object.assign(l, d, { approved: false })
  },
)
register('approveOffer', ['Manager'], { id: text }, (db, u, d) => {
  const l = owned(db, u, d.id)
  valid(l.status === 'Offer')
  ensure(l.offerBy !== u.id, 'Another manager must review your own offer')
  l.approved = true
  notify(db, l.agent, 'Offer approved · ' + l.name)
  return l
})
function schedule(total, deposit, count, start, rental) {
  const base = Math.floor((total - deposit) / count)
  const due = (date, amount) => ({ date, amount, paid: 0 })
  const rows = deposit ? [due(start, deposit)] : []
  for (let i = 1; i <= count; i++) {
    const first = start.slice(0, 8) + '05'
    rows.push(
      due(
        rental ? month(first, i - (first >= start ? 1 : 0)) : month(start, i),
        i === count ? total - deposit - base * (i - 1) : base,
      ),
    )
  }
  return rows
}
function expire(db) {
  for (const c of db.contracts)
    if (c.status === 'Held' && Date.now() >= c.expires) {
      c.status = 'Expired'
      pick(db.properties, c.unit).status = 'Available'
      pick(db.leads, c.lead).status = 'Offer'
      log(db, { name: 'System' }, 'Hold expired', c)
    }
}
register(
  'reserve',
  agents,
  { id: text, count: money.max(60), deposit: number, start: date },
  (db, u, d) => {
    const l = owned(db, u, d.id),
      p = local(db.properties, u, l.unit),
      rent = p.mode === 'Rent'
    valid(
      l.approved && l.status === 'Offer' && l.agent && p.published,
      'Assign a sales agent and approve the offer first',
    )
    ensure(p.status === 'Available', 'Already claimed', 409)
    if (rent) ensure(can(u, 'Manager'))
    const total = rent ? l.amount * d.count + d.deposit : l.amount
    valid(total - d.deposit >= d.count, 'Deposit exceeds price')
    valid(d.start >= day(), 'Choose today or a future date')
    p.status = rent ? 'Rented' : 'Reserved'
    l.status = 'Booked'
    const portal = db.users.find(
      (x) => x.role === (rent ? 'Tenant' : 'Customer') && x.email === l.email,
    )
    return add(db, 'contracts', {
      client: portal?.id,
      unit: p.id,
      lead: l.id,
      name: l.name,
      customer: l.customer,
      agent: l.agent,
      branch: p.branch,
      mode: p.mode,
      total,
      deposit: d.deposit,
      start: d.start,
      end: month(d.start, d.count),
      rate: l.amount,
      status: rent ? 'Active' : 'Held',
      expires: Date.now() + 172800000,
      dues: schedule(total, d.deposit, d.count, d.start, rent),
    })
  },
)
const balance = (c) => c.dues.reduce((sum, r) => sum + r.amount - r.paid, 0)
register(
  'contract',
  ['Manager'],
  {
    id: text,
    action: z.enum(['Confirm', 'Cancel', 'Settle', 'Renew', 'Checkout']),
    note: text,
  },
  (db, u, d) => {
    const c = local(db.contracts, u, d.id),
      p = pick(db.properties, c.unit),
      l = pick(db.leads, c.lead)
    if (d.action === 'Confirm') {
      valid(c.status === 'Held')
      c.status = 'Confirmed'
    }
    if (d.action === 'Cancel') {
      valid(
        ['Held', 'Confirmed'].includes(c.status) && balance(c) === c.total,
        'Reverse paid receipts before cancellation',
      )
      c.status = 'Cancelled'
      p.status = 'Available'
      l.status = 'Offer'
      l.approved = false
    }
    if (['Settle', 'Checkout'].includes(d.action))
      valid(
        !db.payments.some((r) => r.contract === c.id && r.status === 'Review'),
        'Resolve the refund request first',
      )
    if (d.action === 'Settle') {
      valid(
        c.status === 'Confirmed' && !balance(c),
        'Confirmation and full payment required',
      )
      c.status = 'Settled'
      p.status = 'Sold'
      l.status = 'Won'
      c.closed = day()
      c.commission = Math.round(c.total / 100)
    }
    if (d.action === 'Renew') {
      valid(c.status === 'Active')
      c.dues.push(...schedule(c.rate * 12, 0, 12, c.end, true))
      c.total += c.rate * 12
      c.end = month(c.end, 12)
    }
    if (d.action === 'Checkout') {
      valid(
        c.status === 'Active' && !balance(c),
        'Clear outstanding rent first',
      )
      c.depositOutcome = d.note
      c.closedLease = day()
      c.status = 'Ended'
      p.status = 'Available'
      l.status = 'Won'
    }
    c.note = d.note
    notify(db, c.agent, p.name + ' · ' + d.action)
    return c
  },
)
function allocate(c, amount) {
  valid(
    amount > 0 && amount <= balance(c),
    'Amount exceeds outstanding balance',
  )
  for (const line of c.dues) {
    const part = Math.min(amount, line.amount - line.paid)
    line.paid += part
    amount -= part
  }
}
register(
  'payment',
  ['Accountant'],
  {
    id: text,
    amount: money,
    method: z.enum(['Cash', 'Bank']),
    reference: text,
  },
  (db, u, d) => {
    const c = local(db.contracts, u, d.id),
      prior = db.payments.find((r) => r.reference === d.reference)
    if (prior) {
      ensure(
        prior.user === u.id &&
          prior.contract === c.id &&
          prior.amount === d.amount &&
          prior.method === d.method,
        'Reference already used',
        409,
      )
      return prior
    }
    valid(
      ['Active', 'Confirmed'].includes(c.status),
      'Confirm the agreement first',
    )
    const deposit =
      c.mode === 'Rent'
        ? Math.min(d.amount, Math.max(0, c.deposit - (c.total - balance(c))))
        : 0
    allocate(c, d.amount)
    notify(db, c.agent, 'Payment recorded · ' + c.name)
    return add(db, 'payments', {
      contract: c.id,
      branch: c.branch,
      amount: d.amount,
      deposit,
      method: d.method,
      reference: d.reference,
      status: 'Verified',
      user: u.id,
    })
  },
)
register('refund', ['Accountant', 'Manager'], { id: text }, (db, u, d) => {
  const r = local(db.payments, u, d.id),
    c = pick(db.contracts, r.contract)
  valid(['Confirmed', 'Active'].includes(c.status), 'Closed agreement')
  if (r.status === 'Verified') {
    r.status = 'Review'
    r.requester = u.id
    return r
  }
  ensure(r.requester !== u.id && can(u, 'Accountant'))
  valid(r.status === 'Review')
  r.status = 'Reversed'
  const paid = c.total - balance(c) - r.amount
  c.dues.forEach((line) => (line.paid = 0))
  if (paid) allocate(c, paid)
  let remaining = c.mode === 'Rent' ? c.deposit : 0
  for (const row of db.payments
    .filter((x) => x.contract === c.id && x.status !== 'Reversed')
    .reverse()) {
    row.deposit = Math.min(remaining, row.amount)
    remaining -= row.deposit
  }
  return r
})
register(
  'expense',
  ['Accountant'],
  { title: text, amount: money, branch: text },
  (db, u, d) => {
    ensure(same(u, d))
    pick(db.branches, d.branch)
    return add(db, 'expenses', d)
  },
)
module.exports = { schedule, balance, allocate, expire }
