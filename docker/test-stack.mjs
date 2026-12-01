import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'

const compose = ['compose', '-f', 'compose.yaml', '-f', 'compose.local.yaml']
const configuration = JSON.parse(
  execFileSync('docker', [...compose, 'config', '--format', 'json'], {
    encoding: 'utf8'
  })
)
const port = configuration.services.nextjs.ports[0].published
const origin = `http://127.0.0.1:${port}`
const guiPort = configuration.services.mongonaut.ports[0].published

const home = await fetch(origin, {
  method: 'HEAD',
  signal: AbortSignal.timeout(10000)
})
assert.equal(home.status, 200, 'App must serve the homepage')
assert.match(home.headers.get('content-type') ?? '', /^text\/html\b/)

const health = await fetch(`${origin}/api/health`, {
  signal: AbortSignal.timeout(10000)
})
assert.equal(health.status, 200, 'App must connect to MongoDB')
assert.equal((await health.json()).database, 'connected')
assert.equal(health.headers.get('cache-control'), 'no-store')

const ready = await fetch(`http://127.0.0.1:${guiPort}/api/ready`, {
  signal: AbortSignal.timeout(10000)
})
assert.equal(ready.status, 200, 'Mongonaut must be ready')
const gui = await ready.json()
assert.equal(gui.auth.enabled, true)
assert.equal(gui.mongo, 'connected')

console.log('PASS: homepage, MongoDB health, and Mongonaut readiness.')
