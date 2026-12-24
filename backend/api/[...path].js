const store = require('../src/store')
const createApp = require('../src/create-app')

let app
let connection

module.exports = async function handler(req, res) {
  try {
    if (!app) {
      app = createApp(
        store,
        process.env.JWT_ACCESS_SECRET,
        process.env.FRONTEND_URL,
      )
    }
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
      message: 'API unavailable. Check backend configuration and Atlas access.',
    })
  }
}
