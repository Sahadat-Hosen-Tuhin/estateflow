const store = require('../src/store')
const { seed } = require('../src/seed-data')
const accounts = require('../src/accounts')
async function main() {
  await store.connect()
  const db = seed()
  const reset = process.argv.includes('--reset-demo')
  const file = reset ? '.accounts-' + Date.now() + '.seed' : '.accounts.seed'
  if (reset) {
    const doc = await store.read()
    if (process.env.CONFIRM_DEMO_RESET !== 'estateflow_demo')
      throw Error('Confirmation missing')
    await accounts(db, file)
    doc.records = db
    if (!(await store.save(doc))) throw Error('Conflict')
  } else {
    await accounts(db, file)
    await store.initialize(db)
  }
  console.log('Created demo. Private logins in backend/' + file)
}
main()
  .catch(() => {
    console.error(
      'Seed not confirmed. Check Atlas, private account file and existing demo. Keep the account file until verified.',
    )
    process.exitCode = 1
  })
  .finally(store.close)
