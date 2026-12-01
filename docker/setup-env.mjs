import { randomBytes } from 'node:crypto'
import { chmodSync, readFileSync, writeFileSync } from 'node:fs'

const envPath = new URL('../.env', import.meta.url)
const examplePath = new URL('../.env.example', import.meta.url)
const secrets = [
  'MONGO_ROOT_PASSWORD',
  'MONGO_APP_PASSWORD',
  'MONGONAUT_PASSWORD',
  'MONGONAUT_AUTH_SECRET'
]
const example = readFileSync(examplePath, 'utf8')
let original
try {
  original = readFileSync(envPath, 'utf8')
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}
let content = original ?? example

for (const line of example.split('\n')) {
  const match = line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/)
  if (!match) continue
  const [, key, defaultValue] = match
  const existing = new RegExp(
    `^[ \\t]*(?:export[ \\t]+)?${key}[ \\t]*=.*$`,
    'm'
  )
  const value = secrets.includes(key)
    ? randomBytes(32).toString('hex')
    : defaultValue

  if (!existing.test(content)) {
    content = `${content.trimEnd()}\n${key}=${value}\n`
  } else if (secrets.includes(key)) {
    const empty = new RegExp(
      `^[ \\t]*(?:export[ \\t]+)?${key}[ \\t]*=[ \\t]*(?:""|'')?[ \\t]*(?:#.*)?$`,
      'm'
    )
    content = content.replace(empty, `${key}=${value}`)
  }
}

if (content !== original) {
  writeFileSync(envPath, content, {
    flag: original === undefined ? 'wx' : 'w',
    mode: 0o600
  })
  console.log(
    original === undefined
      ? 'Created .env with random credentials. Keep this file private.'
      : 'Added missing settings and filled empty secrets in .env. Existing values were preserved.'
  )
} else {
  console.log(
    '.env already has all template settings; existing values were preserved.'
  )
}
chmodSync(envPath, 0o600)
