const express = require('express')
const store = require('./src/store')
const createApp = require('./src/create-app')

const app = express()
const api = createApp(
  store,
  process.env.JWT_ACCESS_SECRET,
  process.env.FRONTEND_URL,
)
let connection

async function initialize() {
  if (!connection) {
    connection = store.connect().catch((error) => {
      connection = undefined
      throw error
    })
  }
  await connection
}

app.use(async (req, res, next) => {
  try {
    await initialize()
    next()
  } catch (error) {
    console.error('EstateFlow API initialization failed', error)
    res.status(503).json({
      status: 'unhealthy',
      message: 'Backend unavailable. Check environment and Atlas access.',
    })
  }
})
app.use((req, res, next) => api(req, res, next))

module.exports = app
