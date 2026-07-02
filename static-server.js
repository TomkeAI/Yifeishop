const http = require('http');
const fs = require('fs');
const path = require('path');

const mime = {
  'html': 'text/html; charset=utf-8',
  'css': 'text/css',
  'js': 'application/javascript',
  'svg': 'image/svg+xml',
  'png': 'image/png',
  'jpg': 'image/jpeg',
  'jpeg': 'image/jpeg',
  'json': 'application/json',
  'ico': 'image/x-icon',
  'woff': 'font/woff',
  'woff2': 'font/woff2',
  'ttf': 'font/ttf',
};

const root = path.join(__dirname, 'out');

function serveFile(filePath, res) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    let ext = path.extname(filePath).slice(1).toLowerCase();
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function resolveUrl(urlPath) {
  // Remove query string
  urlPath = urlPath.split('?')[0];

  // Try exact file first
  let fullPath = path.join(root, urlPath);
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    return fullPath;
  }

  // Try index.html in directory
  let indexHtml = path.join(root, urlPath, 'index.html');
  if (fs.existsSync(indexHtml)) {
    return indexHtml;
  }

  // Try .html appended
  let htmlFile = path.join(root, urlPath + '.html');
  if (fs.existsSync(htmlFile)) {
    return htmlFile;
  }

  return null;
}

const server = http.createServer((req, res) => {
  let urlPath = req.url;

  // Security: prevent directory traversal
  if (urlPath.includes('..')) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  let filePath = resolveUrl(urlPath);

  if (!filePath) {
    // Fallback: serve index.html (SPA mode)
    filePath = path.join(root, 'index.html');
  }

  // Security check
  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  serveFile(filePath, res);
});

server.listen(8081, '0.0.0.0', () => {
  console.log('Server running at http://localhost:8081');
  console.log('Serving files from:', root);
});
