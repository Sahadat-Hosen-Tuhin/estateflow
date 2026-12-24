const store = require('./store')
const createApp = require('./create-app')
store
  .connect()
  .then(() => {
    createApp(
      store,
      process.env.JWT_ACCESS_SECRET,
      process.env.FRONTEND_URL,
    ).listen(
      Number(process.env.PORT || 4000),
      '127.0.0.1',
      () => console.log('EstateFlow API ready'),
    )
  })
  .catch(() => {
    console.error(
      'Check backend/.env, Atlas access and estateflow_demo database',
    )
    process.exit(1)
  })
