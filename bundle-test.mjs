// Checks the public build for private material. Run after `npm run build`.
// Letters, the password digest and media links must only come from the
// server at /api/sketchbook, never from files in dist/.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'

const root = 'dist'
assert.ok(fs.existsSync(root), 'Run npm run build first')

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    return e.isDirectory() ? files(p) : [p]
  })
}
const texts = files(root)
  .filter((f) => /\.(html|js|css|json|txt|map)$/.test(f))
  .map((f) => [f, fs.readFileSync(f, 'utf8')])

// Values that would only exist if private settings leaked into the bundle.
const secrets = []
if (process.env.SKETCHBOOK_LOCK) {
  const lock = JSON.parse(process.env.SKETCHBOOK_LOCK)
  if (/^[0-9a-f]{64}$/.test(lock.digest ?? '')) secrets.push(lock.digest)
  for (const l of lock.letters ?? [])
    for (const k of ['text', 'photo', 'voice', 'transcript', 'answer'])
      if (l[k] && l[k].length > 8) secrets.push(l[k])
}
for (const f of ['private/Sketchbook-password.txt', 'private/memories.json'])
  if (fs.existsSync(f)) secrets.push(fs.readFileSync(f, 'utf8').trim())

for (const [file, text] of texts) {
  assert.ok(
    !text.includes('SKETCHBOOK_LOCK'),
    file + ' names the private server variable',
  )
  assert.ok(
    !/"digest"\s*:\s*"[0-9a-f]{64}"/.test(text),
    file + ' contains a password digest',
  )
  for (const s of secrets)
    assert.ok(!text.includes(s), file + ' contains private material')
}
console.log(
  'Bundle privacy passed: ' +
    texts.length +
    ' files checked, ' +
    secrets.length +
    ' private values',
)
