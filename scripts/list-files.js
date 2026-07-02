const fs = require('fs')
const path = require('path')

const root = process.cwd()
const ignoreDirs = new Set(['node_modules', '.next', '.git', '.cache'])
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
console.log(JSON.stringify(files))
