const mongoose = require('mongoose')
require('dotenv').config({ quiet: true })
const Company = mongoose.model(
  'Company',
  new mongoose.Schema({
    _id: String,
    revision: Number,
    records: mongoose.Schema.Types.Mixed,
  }),
)
const key = 'estateflow-showcase-v1'
async function connect() {
  const uri = process.env.DATABASE_URL || ''
  if (
    !uri.startsWith('mongodb+srv://') ||
    !['', '/', '/estateflow_demo'].includes(new URL(uri).pathname)
  )
    throw Error('Set the Atlas estateflow_demo URI in backend/.env')
  await mongoose.connect(uri, {
    dbName: 'estateflow_demo',
    serverSelectionTimeoutMS: 8000,
  })
}
async function read() {
  const doc = await Company.findById(key).lean()
  if (!doc) throw Error('Seed required')
  return doc
}
async function save(doc) {
  if (Buffer.byteLength(JSON.stringify(doc)) > 10500000)
    throw Error('Demo size limit')
  const result = await Company.updateOne(
    { _id: key, revision: doc.revision },
    { $set: { records: doc.records }, $inc: { revision: 1 } },
  )
  return result.modifiedCount === 1
}
async function initialize(records) {
  await Company.create({ _id: key, revision: 1, records })
}
module.exports = {
  connect,
  read,
  save,
  initialize,
  close: () => mongoose.disconnect(),
}
