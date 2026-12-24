const test = require('node:test'),
  assert = require('node:assert/strict')
const { base } = require('../src/fixtures')
const { actions: a } = require('../src/actions')
const { balance, schedule } = require('../src/commerce')
test('closed loop inquiry, approval, stock and partial receipt', () => {
  const db = base(),
    [admin, m, , s] = db.users
  db.properties.push({
    id: 'unit',
    branch: s.branch,
    mode: 'Buy',
    published: true,
    status: 'Available',
  })
  const l = a.inquiry(
    db,
    { role: 'Visitor' },
    {
      unit: 'unit',
      name: 'Demo',
      note: 'Visit',
      email: 'buyer@example.com',
      phone: '',
    },
  )
  const id = l.id
  a.assign(db, m, { id, agent: s.id })
  a.follow(db, s, {
    id,
    status: 'Offer',
    amount: 8000000,
    note: 'Ready',
    next: '2026-12-26',
  })
  const hold = {
    id,
    count: 12,
    deposit: 800000,
    start: require('../src/core').day(),
  }
  assert.throws(() => a.reserve(db, s, hold))
  a.approveOffer(db, m, { id })
  const c = a.reserve(db, s, hold)
  assert.throws(() => a.reserve(db, s, hold))
  a.contract(db, m, { id: c.id, action: 'Confirm', note: 'Reviewed' })
  const pay = { id: c.id, amount: 1000000, reference: 'R1', method: 'Bank' }
  a.payment(db, admin, pay)
  a.payment(db, admin, pay)
  assert.equal(balance(c), 7000000)
  assert.equal(c.dues[1].paid, 200000)
  assert.throws(() =>
    a.contract(db, m, { id: c.id, action: 'Settle', note: 'Early' }),
  )
  assert.equal(schedule(101, 0, 3, '2024-01-31', false)[0].date, '2024-02-29')
})
