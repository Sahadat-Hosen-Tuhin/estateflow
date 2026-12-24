const store = require('../src/store')
const createApp = require('../src/app')

const app = createApp(
  store,
  process.env.JWT_ACCESS_SECRET,
  process.env.FRONTEND_URL,
)
let connection

module.exports = async function handler(req, res) {
  try {
    if (!connection) {
      connection = store.connect().catch((error) => {
        connection = undefined
        throw error
      })
    }
    await connection
    return app(req, res)
  } catch (error) {
    console.error('EstateFlow API initialization failed', error)
    return res.status(503).json({
      message: 'Workspace unavailable. Check Atlas configuration and seed data.',
    })
  }
}
