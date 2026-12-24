const { randomBytes } = require('node:crypto')
const bcrypt = require('bcryptjs')
const fs = require('node:fs')
async function accounts(db, file) {
  const lines = []
  for (const u of db.users.slice(0, 12)) {
    const password = randomBytes(16).toString('base64url')
    u.hash = await bcrypt.hash(password, 10)
    lines.push(u.role + ' ' + u.email + ' ' + password)
  }
  fs.writeFileSync(file, lines.join('\n'), { flag: 'wx', mode: 0o600 })
}
module.exports = accounts
