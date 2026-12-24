// Explicit, isolated walkthrough mode. Never used as an Atlas fallback.
const crypto = require('node:crypto')
const path = require('node:path')
const express = require('express')
const { seed } = require('../src/seed-data')
const accounts = require('../src/accounts')
const createApp = require('../src/create-app')
async function preview() {
  let state = { records: seed(), revision: 1 }
  const local = {
    preview: true,
    read: async () => structuredClone(state),
    save: async (doc) => {
      if (doc.revision !== state.revision) return false
      state = { records: doc.records, revision: doc.revision + 1 }
      return true
    },
  }
  const dist = path.resolve(__dirname, '../../frontend/dist')
  if (!require('fs').existsSync(path.join(dist, 'index.html')))
    throw Error('Build the frontend first')
  const origin = 'http://127.0.0.1:4180'
  const app = createApp(local, crypto.randomBytes(48).toString('hex'), origin)
  app.use(express.static(dist))
  app.get('/workspace', (req, res) =>
    res.sendFile(path.join(dist, 'index.html')),
  )
  const file = '.preview-' + Date.now() + '.seed'
  await accounts(state.records, file)
  app.listen(4180, '127.0.0.1', () =>
    console.log(
      'Temporary preview ' +
        origin +
        '/workspace | private logins in backend/' +
        file,
    ),
  )
}
preview()
