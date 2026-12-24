const test = require('node:test')
const assert = require('node:assert/strict')
const { seed } = require('../src/seed-data')
const { day, shift } = require('../src/core')
const { balance } = require('../src/commerce')
const { scope } = require('../src/access')
const { actions: a } = require('../src/actions')
test('partial rent, retry, reversal review, extension and expiry reminders', () => {
  const db = seed(),
    [admin, m, , , employee, finance] = db.users
  const lease = db.contracts.find((c) => c.id === 'A30')
  const before = balance(lease)
  const data = {
    id: lease.id,
    amount: 5000,
    reference: 'DEMO-BANK-20',
    method: 'Bank',
  }
  assert.throws(() => a.payment(db, employee, data))
  const receipt = a.payment(db, admin, data)
  a.payment(db, admin, data)
  assert.equal(balance(lease), before - 5000)
  a.refund(db, m, { id: receipt.id })
  assert.throws(() => a.refund(db, m, { id: receipt.id }))
  a.refund(db, finance, { id: receipt.id })
  assert.equal(balance(lease), before)
  const n = lease.dues.length
  a.contract(db, m, { id: lease.id, action: 'Renew', note: 'Extension' })
  assert.equal(lease.dues.length, n + 12)
  const reminder = scope(db, admin).alerts.find((r) =>
    r.title.startsWith('Payment due'),
  )
  a.markRead(db, admin, { id: reminder.id })
  assert.equal(
    scope(db, admin).alerts.filter(
      (r) => r.id === reminder.id && r.status === 'Unread',
    ).length,
    0,
  )
})
test('manager cannot access other branch or complete a dependency early', () => {
  const db = seed(),
    [, m, , , e] = db.users
  assert.throws(() => a.archive(db, m, { id: 'U13' }))
  const task = {
    user: e.id,
    due: day(),
    priority: 'Normal',
    link: '',
    title: 'Site visit',
  }
  const first = a.task(db, m, task)
  const second = a.task(db, m, {
    ...task,
    dependency: first.id,
    repeat: 'Weekly',
  })
  const done = { id: second.id, status: 'Done', note: 'Checked' }
  assert.throws(() => a.progress(db, m, done))
  assert.throws(() => a.progress(db, e, done))
  a.progress(db, m, { ...done, id: first.id })
  a.progress(db, m, done)
  assert.equal(db.tasks[0].due, shift(day(), 7))
  assert.throws(() => a.progress(db, m, done))
})
test('deterministic fixture counts, contracts and receipts reconcile', () => {
  for (const date of ['2024-02-29', '2026-01-01', '2026-12-31']) {
    const db = seed(date)
    assert.equal(db.leads.length, 36)
    assert.equal(db.users.filter((u) => u.role === 'Manager').length, 2)
    assert.equal(db.contracts.filter((c) => c.status === 'Settled').length, 8)
    for (const c of db.contracts) {
      assert.equal(
        c.dues.reduce((s, r) => s + r.amount, 0),
        c.total,
      )
      assert.equal(
        db.payments
          .filter((r) => r.contract === c.id)
          .reduce((s, r) => s + r.amount, 0),
        c.total - balance(c),
      )
      assert(
        db.users.some(
          (u) =>
            u.id === c.agent && u.role === 'Sales' && u.branch === c.branch,
        ),
      )
    }
  }
})

test('owner settlement subtracts approved repair cost and hides costs from tenant', () => {
  const db = seed(),
    admin = db.users[0],
    tenant = db.users[7],
    owner = db.users[8]
  const statement = () =>
    scope(db, owner).settlements.reduce((n, r) => n + r.amount, 0)
  const before = statement()
  const vendor = a.extra(db, admin, {
    kind: 'Vendor',
    branch: 'Uttara',
    title: 'Fictional plumbing',
    note: 'Local',
    due: day(),
  })
  a.resolve(db, admin, { id: vendor.id, note: 'Checked' })
  a.inspection(db, admin, { id: 'X0', vendor: vendor.id, due: day() })
  a.resolve(db, admin, { id: 'X0', note: 'Fixed', cost: 1500 })
  assert.equal(statement(), before - 1500)
  assert.equal(scope(db, tenant).expenses.length, 0)
  assert.equal(
    scope(db, tenant).extras.find((r) => r.id === 'X0').cost,
    undefined,
  )
})
