const test = require('node:test'),
  assert = require('node:assert/strict')
const { seed } = require('../src/seed-data')
const { actions: a } = require('../src/actions')
const { scope } = require('../src/access')
test('payroll, approvals and isolated portals', () => {
  const db = seed(),
    [admin, m, hr, s, e, finance, buyer, tenant] = db.users
  const data = {
    kind: 'Payroll',
    user: e.id,
    due: '2026-12-30',
    title: 'December',
    note: 'Base',
    amount: 60000,
  }
  const payroll = a.extra(db, hr, data)
  assert.throws(() => a.extra(db, hr, data))
  assert.throws(() => a.extra(db, s, data))
  const resolve = { id: payroll.id, note: 'Ready' }
  assert.throws(() => a.resolve(db, hr, resolve))
  assert.equal(
    scope(db, e).extras.filter((r) => r.kind === 'Payroll').length,
    0,
  )
  a.resolve(db, admin, resolve)
  assert.equal(scope(db, e).extras[0].amount, 60000)
  const q = a.extra(db, m, {
    kind: 'Quote',
    title: 'Paint',
    note: 'White',
    due: data.due,
    amount: 100,
  })
  a.resolve(db, finance, { ...resolve, id: q.id })
  assert.equal(db.expenses[0].ref, q.id)
  assert.throws(() => a.resolve(db, finance, { ...resolve, id: q.id }))
  assert.equal(scope(db, buyer).contracts.length, 1)
  assert.equal(scope(db, tenant).contracts.length, 1)
  assert.throws(() =>
    a.extra(db, tenant, {
      kind: 'Repair',
      unit: 'U30',
      title: 'Fan',
      note: 'Loose',
      due: data.due,
    }),
  )
})
