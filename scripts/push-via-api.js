const https = require('https')
const fs = require('fs')
const path = require('path')

const TOKEN = process.argv[2]
const OWNER = 'TomkeAI'
const REPO = 'my-malaysia-store'
const BRANCH = 'main'
const API = `https://api.github.com/repos/${OWNER}/${REPO}`

function api(method, url, body) {
  return new Promise((resolve, reject) => {
    const targetUrl = url.startsWith('http') ? url : `${API}${url}`
    const u = new URL(targetUrl)
    const opts = {
      hostname: u.hostname,
      path: u.pathname + u.search,
      method,
      headers: {
        'Authorization': `token ${TOKEN}`,
        'Accept': 'application/vnd.github+json',
        'User-Agent': 'push-script',
        'Content-Type': 'application/json',
      },
    }
    const req = https.request(opts, (res) => {
      let data = ''
      res.on('data', (c) => (data += c))
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) })
        } catch {
          resolve({ status: res.statusCode, body: { raw: data } })
        }
      })
    })
    req.on('error', reject)
    if (body) req.write(JSON.stringify(body))
    req.end()
  })
}

async function main() {
  const ignoreDirs = new Set(['node_modules', '.next', '.git', '.cache', 'scripts'])
  const ignoreFiles = new Set(['package-lock.json'])

  function walk(dir) {
    const files = []
    const entries = fs.readdirSync(path.join('.', dir), { withFileTypes: true })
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

  const filePaths = walk('')
  console.log(`Pushing ${filePaths.length} files...`)

  // Step 1: Get the current HEAD commit
  const head = await api('GET', `/git/refs/heads/${BRANCH}`)
  if (head.status !== 200) {
    console.error('Failed to get HEAD:', head.body.message)
    process.exit(1)
  }
  const parentSha = head.body.object.sha
  console.log(`Current HEAD: ${parentSha}`)

  // Step 2: Get the base tree
  const baseCommit = await api('GET', `/git/commits/${parentSha}`)
  const baseTreeSha = baseCommit.body.tree.sha
  console.log(`Base tree: ${baseTreeSha}`)

  // Step 3: Create blobs for all files
  const blobs = []
  for (const fp of filePaths) {
    const content = fs.readFileSync(fp, 'utf-8')
    const blob = await api('POST', '/git/blobs', { content, encoding: 'utf-8' })
    if (blob.status !== 201) {
      console.error(`Blob failed for ${fp}:`, JSON.stringify(blob.body).slice(0, 100))
      continue
    }
    blobs.push({ path: fp, mode: '100644', type: 'blob', sha: blob.body.sha })
    process.stdout.write('.')
  }
  console.log(`\n${blobs.length} blobs created`)

  // Step 4: Create new tree with base tree as parent
  const treeRes = await api('POST', '/git/trees', {
    base_tree: baseTreeSha,
    tree: blobs,
  })
  if (treeRes.status !== 201) {
    console.error('Tree failed:', JSON.stringify(treeRes.body).slice(0, 200))
    process.exit(1)
  }
  const treeSha = treeRes.body.sha
  console.log(`Tree: ${treeSha}`)

  // Step 5: Create commit
  const commitRes = await api('POST', '/git/commits', {
    message: 'feat: Malaysia Craft e-commerce - full prototype',
    tree: treeSha,
    parents: [parentSha],
  })
  if (commitRes.status !== 201) {
    console.error('Commit failed:', JSON.stringify(commitRes.body).slice(0, 200))
    process.exit(1)
  }
  const commitSha = commitRes.body.sha
  console.log(`Commit: ${commitSha}`)

  // Step 6: Update branch ref
  const refRes = await api('PATCH', `/git/refs/heads/${BRANCH}`, {
    sha: commitSha,
    force: false,
  })
  if (refRes.status !== 200) {
    console.error('Ref update failed:', JSON.stringify(refRes.body).slice(0, 200))
    process.exit(1)
  }
  console.log(`Branch updated: ${refRes.body.ref}`)
  console.log(`\nDone! https://github.com/${OWNER}/${REPO}`)
}

main().catch((e) => console.error('Error:', e.message))
