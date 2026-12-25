// Máy chủ nhỏ để chạy thử trên máy: node serve.mjs rồi mở http://localhost:5199
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url)),
  port = +process.env.PORT || 5199;
const type = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[/\\]+/, '');
  try {
    if (path.startsWith('..')) throw 0;
    const file = join(root, path || 'index.html'),
      body = await readFile(file);
    res.writeHead(200, { 'content-type': type[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Không có tệp này');
  }
}).listen(port, '127.0.0.1', () => console.log(`Mở http://localhost:${port} để vào thị trấn`));
