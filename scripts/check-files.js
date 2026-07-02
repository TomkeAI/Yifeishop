const fs = require('fs')
const path = require('path')

const root = process.cwd()
const ignoreDirs = new Set(['node_modules', '.next', '.git', '.cache', 'scripts'])
const ignoreFiles = new Set(['package-lock.json'])

function walk(dir) {
  const files = []
  const entries = fs.readdirSync(path.join(root, dir), { withFileTypes: true })
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (!ignoreDirs.has(e.name)) files.push(...walk(full))
    } else if (!ignoreFiles.has(e.name)) {
      files.push(full.replace(/\\/g, '/'))
    }
  }
  return files
}

const files = walk('')
const payload = files.map(f => ({
  path: f,
  content: fs.readFileSync(path.join(root, f), 'utf-8')
}))

// Output as a format that's easier to split
const batchSize = 10
for (let i = 0; i < payload.length; i += batchSize) {
  const batch = payload.slice(i, i + batchSize)
  console.log(`BATCH ${i / batchSize + 1}:`)
  batch.forEach(f => console.log(`  ${f.path} (${f.content.length}B)`))
}
console.log(`\nTotal: ${payload.length} files`)
