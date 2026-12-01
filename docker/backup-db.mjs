import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdir, open, rename, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pipeline } from 'node:stream/promises'

const directory = resolve(process.argv[2] || 'backups')
await mkdir(directory, { recursive: true, mode: 0o700 })
const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
const archive = join(
  directory,
  `database-${timestamp}-${randomUUID()}.archive.gz`
)
const partial = `${archive}.partial`
const output = await open(partial, 'wx', 0o600)

try {
  // Resolve credentials inside MongoDB's container, without passing them as
  // arguments on the host or reading its root/admin password.
  const child = spawn(
    'docker',
    [
      'compose',
      '-f',
      'compose.yaml',
      'exec',
      '-T',
      'mongodb',
      'sh',
      '-c',
      'exec mongodump --username "$MONGO_APP_USERNAME" --password "$MONGO_APP_PASSWORD" --authenticationDatabase "$MONGO_INITDB_DATABASE" --db "$MONGO_INITDB_DATABASE" --archive --gzip'
    ],
    { stdio: ['ignore', 'pipe', 'inherit'] }
  )
  const finished = new Promise((resolve, reject) => {
    child.once('error', reject)
    child.once('close', (code) => {
      if (code === 0) resolve()
      else reject(new Error(`Database backup failed (exit ${code})`))
    })
  })
  const stream = pipeline(child.stdout, output.createWriteStream()).catch(
    (error) => {
      child.kill('SIGTERM')
      throw error
    }
  )
  const results = await Promise.allSettled([stream, finished])
  const failure = results.find((result) => result.status === 'rejected')
  if (failure) throw failure.reason

  // Only successful dumps get the final filename; incomplete archives are removed.
  await rename(partial, archive)
  console.log(`Database backup saved: ${archive}`)
} catch (error) {
  await output.close().catch(() => {})
  await rm(partial, { force: true })
  throw error
}
