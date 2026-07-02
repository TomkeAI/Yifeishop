const https = require('https')
const fs = require('fs')

const TOKEN = process.argv[2]
const OWNER = 'TomkeAI'
const REPO = 'my-malaysia-store'

function putFile(path, content, sha, message) {
  return new Promise((resolve, reject) => {
    const b64 = Buffer.from(content, 'utf-8').toString('base64')
    const body = JSON.stringify({ message, content: b64, sha, branch: 'main' })
    const u = new URL(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${path}`)
    const opts = {
      hostname: u.hostname, path: u.pathname + u.search, method: 'PUT',
      headers: { 'Authorization': `token ${TOKEN}`, 'User-Agent': 'push', 'Content-Type': 'application/json' }
    }
    const req = https.request(opts, res => {
      let d = ''
      res.on('data', c => d += c)
      res.on('end', () => {
        const r = JSON.parse(d)
        console.log(`${path}: ${r.commit ? r.commit.sha.slice(0,7) : 'ERROR ' + (r.message || '')}`)
        resolve()
      })
    })
    req.on('error', reject)
    req.write(body)
    req.end()
  })
}

async function main() {
  // Push next.config.js
  const configContent = fs.readFileSync('next.config.js', 'utf-8')
  await putFile('next.config.js', configContent, 'c4d6a23176eb7803c1cf336de8dc41aaa383bc90', 'chore: remove output export for vercel')

  // Push [id].js  
  const detailContent = fs.readFileSync('pages/products/[id].js', 'utf-8')
  await putFile('pages/products/%5Bid%5D.js', detailContent, 'd90c7e631b2433bb1177fd4af96c9f98174d5699', 'feat: add getStaticPaths for static export support')

  console.log('Done!')
}

main().catch(e => console.error('Error:', e.message))
