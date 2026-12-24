const test = require('node:test'),
  assert = require('node:assert/strict')
const { base } = require('../src/fixtures')
const { actions } = require('../src/actions')
const { scope } = require('../src/access')
test('scope and boundaries', () => {
  const db = base(),
    [admin, manager, hr, sales, employee] = db.users
  assert.throws(() => actions.branch(db, employee, { name: 'New' }))
  assert.throws(() => actions.markRead(db, manager, { id: db.alerts[0].id }))
  assert.equal(scope(db, employee).users.length, 1)
  assert.equal(scope(db, hr).users.length, 24)
  assert.equal(scope(db, sales).activity.length, 0)
  assert.equal(actions.branch(db, admin, { name: 'Banani' }).name, 'Banani')
})
test('session cookie, csrf, revocation', async (t) => {
  const db = base(),
    secret = require('crypto').randomBytes(32).toString('hex')
  db.users[0].hash = require('bcryptjs').hashSync(secret, 10)
  const store = {
    read: async () => ({ records: db }),
    save: async () => true,
    health: async () => {},
  }
  const server = require('../src/create-app')(
    store,
    secret,
    'http://localhost:5173',
  ).listen(0, '127.0.0.1')
  await new Promise((done) => server.once('listening', done))
  t.after(() => server.close())
  const headers = {
    origin: 'http://localhost:5173',
    'content-type': 'application/json',
  }
  const call = (path, data) =>
    fetch('http://127.0.0.1:' + server.address().port + '/api/v1/' + path, {
      headers,
      method: data ? 'POST' : 'GET',
      body: JSON.stringify(data),
    })
  const health = await (await call('health')).json()
  assert.deepEqual(health, { status: 'ok', database: 'connected' })
  const login = await call('auth/login', {
    email: db.users[0].email,
    password: secret,
  })
  assert.equal(login.status, 200)
  headers.cookie = login.headers.get('set-cookie').split(';')[0]
  assert.equal((await call('auth/logout', {})).status, 403)
  const view = await (await call('workspace')).json()
  assert(!view.me.hash)
  headers['x-csrf-token'] = view.csrf
  assert.equal((await call('auth/logout', {})).status, 204)
  assert.equal((await call('workspace')).status, 401)
})
