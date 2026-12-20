// Tiny static server for local play: `node serve.ts` then open the URL.
// Serves game/ only; the game itself makes no network requests.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'game');
const mime: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json',
};
const port = Number(process.env.PORT || 8080);
createServer(async (req, res) => {
  const path = normalize(join(root, decodeURIComponent(new URL(req.url || '/', 'http://x').pathname)));
  const file = path === root ? join(root, 'index.html') : path;
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('not found');
  }
}).listen(port, () => console.log(`Cinderwing at http://localhost:${port}`));
