import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/main.js': ['main.js', 'text/javascript; charset=utf-8'],
  '/orders.json': ['orders.json', 'application/json; charset=utf-8'],
};
const port = Number(process.env.PORT ?? 4173);

createServer(async (request, response) => {
  const file = FILES[new URL(request.url, 'http://localhost').pathname];
  if (!file) {
    response.writeHead(404).end();
    return;
  }
  const [name, type] = file;
  response.writeHead(200, { 'content-type': type }).end(await readFile(new URL(name, import.meta.url)));
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
