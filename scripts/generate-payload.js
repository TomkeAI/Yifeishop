const fs = require('fs')
const path = require('path')

const root = process.cwd()
const ignoreDirs = new Set(['node_modules', '.next', '.git', '.cache'])
const ignoreFiles = new Set(['package-lock.json', 'scripts/list-files.js'])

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

// Write as JSON for the MCP tool
const outPath = path.join(root, 'scripts', 'push-payload.json')
fs.writeFileSync(outPath, JSON.stringify(payload, null, 0))
console.log('Payload written:', payload.length, 'files')
