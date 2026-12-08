import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { renderPage } from './dist/render.mjs';
const files = new Map([
  ['/client.js', 'text/javascript'],
  ['/client.css', 'text/css'],
  ['/scene.svg', 'image/svg+xml'],
]);
const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  try {
    if (url.pathname === '/') {
      const selected = url.searchParams.get('force');
      const forcedTheme = selected === 'light' || selected === 'dark' ? selected : undefined;
      response.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
      response.end(renderPage(forcedTheme));
    } else if (files.has(url.pathname)) {
      response.writeHead(200, {'Content-Type':files.get(url.pathname)});
      response.end(await readFile(new URL(`./dist${url.pathname}`, import.meta.url)));
    } else if (url.pathname === '/favicon.ico') {
      response.writeHead(204).end();
    } else {
      response.writeHead(404).end('Not found');
    }
  } catch {
    response.writeHead(500).end('Unable to render page');
  }
});
server.listen(Number(process.env.PORT || 4386), '127.0.0.1', () => {
  console.log(`Example: http://127.0.0.1:${server.address().port}`);
});
