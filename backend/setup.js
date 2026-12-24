const fs = require('node:fs')
const crypto = require('node:crypto')
const dotenv = require('dotenv')
const file = __dirname + '/.env'
let text = fs.existsSync(file)
  ? fs.readFileSync(file, 'utf8')
  : fs.readFileSync(__dirname + '/../.env.example', 'utf8')
if (!dotenv.parse(text).JWT_ACCESS_SECRET) {
  text =
    text.replace(/^JWT_ACCESS_SECRET=.*$/gm, '') +
    '\nJWT_ACCESS_SECRET=' +
    crypto.randomBytes(48).toString('hex') +
    '\n'
  fs.writeFileSync(file, text, { mode: 0o600 })
}
console.log(
  dotenv.parse(text).DATABASE_URL ? 'URI supplied' : 'Awaiting Atlas URI',
)
