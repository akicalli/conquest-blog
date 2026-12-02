// apply.mjs — writes all files from a bundle file in one run.
// Usage (from the project root):  node apply.mjs phase1.bundle.txt
// Bundle format:
//   @@@ FILE: relative/path.ext     -> creates or overwrites that file with the lines below it
//   @@@ DELETE: relative/path.ext   -> deletes that file if it exists
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs'
import { dirname } from 'node:path'

const bundle = process.argv[2]
if (!bundle) {
  console.log('Usage: node apply.mjs <bundle-file>')
  process.exit(1)
}

const text = readFileSync(bundle, 'utf8').replace(/\r\n/g, '\n')
// split() keeps the captured groups: [before, kind, path, content, kind, path, content, ...]
const parts = text.split(/^@@@ (FILE|DELETE): (.+)$/m)

for (let i = 1; i < parts.length; i += 3) {
  const kind = parts[i]
  const path = parts[i + 1].trim()
  const content = parts[i + 2]

  // Safety: only relative paths inside the project
  if (path.startsWith('/') || path.includes('..') || /^[a-zA-Z]:/.test(path)) {
    console.log('skipped unsafe path:', path)
    continue
  }

  if (kind === 'DELETE') {
    if (existsSync(path)) {
      rmSync(path)
      console.log('deleted', path)
    }
    continue
  }

  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content.replace(/^\n/, '').replace(/\n+$/, '') + '\n')
  console.log('wrote  ', path)
}
