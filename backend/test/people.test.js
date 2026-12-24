const test = require('node:test'),
  assert = require('node:assert/strict')
const { seed } = require('../src/seed-data')
const { actions } = require('../src/actions')
const { day, shift } = require('../src/core')
const { hours, weekend, holiday } = require('../src/people')
test('seed, leave and attendance reconciliation', () => {
  const db = seed(),
    [, m, , , e] = db.users
  assert.equal(db.properties.filter((r) => r.status === 'Available').length, 20)
  assert.equal(db.contracts.length, 20)
  assert.equal(
    db.attendance.length,
    new Set(db.attendance.map((r) => r.user + r.date)).size,
  )
  assert.deepEqual(hours('09:00', '19:00'), { hours: 9, overtime: 1 })
  let start = shift(day(), 1)
  while (weekend(start) || holiday(start)) start = shift(start, 1)
  const l = actions.leave(db, e, {
    start,
    end: start,
    type: 'Annual',
    note: 'Trip',
  })
  const d = { id: l.id, table: 'leaves', status: 'Approved', reason: 'Covered' }
  actions.decision(db, m, d)
  assert.throws(() => actions.decision(db, m, d))
  assert.equal(db.attendance[0].status, 'Leave')
  actions.punch(db, e, { action: 'In' })
  assert.throws(() => actions.punch(db, e, { action: 'In' }))
  actions.punch(db, e, { action: 'Out' })
})
