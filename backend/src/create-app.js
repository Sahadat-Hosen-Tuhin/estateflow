require('./people')
const { expire } = require('./commerce')
const express = require('express')
const { rateLimit } = require('express-rate-limit')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { randomUUID } = require('node:crypto')
const { ZodError } = require('zod')
const { scope, listing } = require('./access')
const { actions } = require('./actions')
const { ensure, log } = require('./core')
async function sendHealth(store, res) {
  if (store.preview) return res.json({ status: 'ok', database: 'memory' })
  try {
    await store.health()
    return res.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    console.error('EstateFlow health check failed', error)
    return res.status(503).json({
      status: 'unhealthy',
      database: 'unavailable',
    })
  }
}
function app(store, secret, origin) {
  if (!secret || secret.length < 32) throw Error('Run npm run setup')
  const app = express(),
    router = express.Router()
  app.use(
    require('helmet')(),
    express.json({ limit: '16kb' }),
    require('cookie-parser')(),
  )
  app.get(['/', '/health'], (req, res) => sendHealth(store, res))
  app.use('/api/v1', router)
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (req.method !== 'GET')
      ensure(req.headers.origin === origin && req.is('application/json'))
    next()
  })
  router.get('/health', (req, res) => sendHealth(store, res))
  const limit = rateLimit({
    windowMs: 60000,
    limit: 30,
    message: { message: 'Please try again in a minute' },
  })
  const opts = {
    httpOnly: true,
    sameSite: 'lax',
    secure: origin.startsWith('https'),
  }
  const claims = { issuer: 'estateflow', audience: 'workspace' }
  async function commit(doc) {
    ensure(
      await store.save(doc),
      'Another change was saved. Refresh and retry.',
      409,
    )
  }
  router.post('/auth/login', limit, async (req, res) => {
    const { email, password } = req.body
    ensure(
      typeof email === 'string' &&
        typeof password === 'string' &&
        Buffer.byteLength(password) <= 72,
      'Invalid credentials',
      401,
    )
    const doc = await store.read(),
      db = doc.records
    const u = db.users.find((r) => r.email === email.trim().toLowerCase())
    if (
      !u?.hash ||
      u.status !== 'Active' ||
      !(await bcrypt.compare(password, u.hash))
    ) {
      log(
        db,
        { id: 'anonymous', name: 'Visitor', branch: 'Private' },
        'Login rejected',
      )
      await commit(doc)
      ensure(false, 'Invalid credentials', 401)
    }
    const session = {
      id: randomUUID(),
      user: u.id,
      csrf: randomUUID(),
      expires: Date.now() + 3600000,
    }
    db.sessions = db.sessions.filter((s) => s.expires > Date.now())
    db.sessions.push(session)
    log(db, u, 'Signed in')
    await commit(doc)
    res.cookie(
      'estate',
      jwt.sign({ sid: session.id }, secret, { ...claims, expiresIn: '1h' }),
      { ...opts, maxAge: 3600000 },
    )
    res.json({ csrf: session.csrf })
  })
  router.get('/public/mode', (req, res) =>
    res.json({ preview: !!store.preview }),
  )
  router.get('/public/content', async (req, res) => {
    const { records: db } = await store.read()
    res.json(
      db.extras
        .filter(
          (r) =>
            r.status === 'Published' &&
            ['Article', 'FAQ', 'Testimonial'].includes(r.kind),
        )
        .map(({ title, note, kind, id }) => ({ title, note, kind, id })),
    )
  })
  router.get('/public/properties', async (req, res) => {
    const { records: db } = await store.read()
    expire(db)
    res.json(
      db.properties
        .filter((r) => r.published && r.status === 'Available')
        .map(listing),
    )
  })
  router.post('/public/newsletter', limit, async (req, res) => {
    const email = require('./actions').email.parse(req.body.email)
    ensure(req.body.consent === true, 'Consent required', 422)
    const doc = await store.read(),
      db = doc.records
    if (!db.extras.some((r) => r.kind === 'Newsletter' && r.email === email)) {
      const row = require('./core').add(db, 'extras', {
        kind: 'Newsletter',
        email,
        title: 'Newsletter consent',
        note: 'Website opt-in, demo only',
        branch: db.branches[0].id,
        status: 'Pending',
        creator: 'Website',
      })
      log(db, { name: 'Website' }, 'Newsletter consent', row)
      await commit(doc)
    }
    res.json({ ok: true })
  })
  router.post('/public/inquiries', limit, async (req, res) => {
    const doc = await store.read()
    actions.inquiry(doc.records, { role: 'Visitor' }, req.body)
    await commit(doc)
    res.status(201).json({ ok: true })
  })
  router.use(async (req, res, next) => {
    let token
    try {
      token = jwt.verify(req.cookies.estate, secret, {
        ...claims,
        algorithms: ['HS256'],
      })
    } catch {
      ensure(false, 'Please sign in', 401)
    }
    const doc = await store.read(),
      db = doc.records
    expire(db)
    const session = db.sessions.find(
      (s) => s.id === token.sid && s.expires > Date.now(),
    )
    const u = db.users.find(
      (r) => r.id === session?.user && r.status === 'Active',
    )
    ensure(u, 'Session expired', 401)
    if (req.method !== 'GET')
      ensure(req.headers['x-csrf-token'] === session.csrf)
    Object.assign(res.locals, { u, db, doc, session })
    next()
  })
  router.get('/workspace', (req, res) => {
    const { u, db, session } = res.locals
    res.json({ ...scope(db, u), csrf: session.csrf, preview: !!store.preview })
  })
  router.post('/auth/logout', async (req, res) => {
    const { u, db, doc, session } = res.locals
    db.sessions = db.sessions.filter((s) => s !== session)
    log(db, u, 'Signed out')
    await commit(doc)
    res.clearCookie('estate', opts).sendStatus(204)
  })
  router.post('/actions/:name', async (req, res) => {
    const { u, db, doc } = res.locals,
      name = req.params.name
    ensure(
      Object.hasOwn(actions, name) && name !== 'inquiry',
      'Unknown action',
      404,
    )
    const row = actions[name](db, u, req.body)
    log(db, u, name, row)
    await commit(doc)
    res.json({ id: row?.id })
  })
  app.use((err, req, res, next) => {
    const invalid = err instanceof ZodError
    const status = invalid ? 422 : err.status || 500
    res.status(status).json({
      message: invalid
        ? 'Check ' + (err.issues[0].path.join('.') || 'submitted fields')
        : status >= 500
          ? 'Workspace unavailable. Check Atlas configuration and seed data.'
          : err.message,
    })
  })
  return app
}
module.exports = app
