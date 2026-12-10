import { createServer } from 'node:http';
import { once } from 'node:events';
import { createWriteStream } from 'node:fs';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { handleRequest } from '../handler.mjs';

const outputRoot = 'nimbus-dist';
const pages = /^\/(en|id)(?:\/(?:products|about|export|contact|news)(?:\/[a-z0-9-]+)?)?$/;
const assets = /^\/(?:style\.css|public\.js|photo\/[a-f0-9-]+\.(?:jpeg|png|webp)|video\/[a-f0-9]+\.(?:mp4|webm)|shipping-logo\/(?:maersk|msc)\.svg)$/;
const pending = new Set(['/en', '/id']);
const routes = new Set();
const server = createServer((req, res) => handleRequest(req, res, { staticSite: true }));
server.listen(0, '127.0.0.1');
await once(server, 'listening');

try {
  const origin = 'http://127.0.0.1:' + server.address().port;
  await mkdir(outputRoot, { recursive: true });
  const output = await mkdtemp(path.join(outputRoot, 'site-'));
  for (const route of pending) {
    if (routes.has(route)) continue;
    routes.add(route);
    const response = await fetch(origin + route, { redirect: 'error' });
    if (!response.ok) throw new Error('Ekspor gagal pada ' + route + ' (HTTP ' + response.status + ')');

    if (pages.test(route)) {
      const html = await response.text();
      for (const [, linked] of html.matchAll(/\b(?:href|src|data-src|poster)="([^"]+)"/g)) {
        const destination = new URL(linked, origin + route);
        if (destination.origin !== origin) continue;
        if (pages.test(destination.pathname) || assets.test(destination.pathname)) pending.add(destination.pathname);
      }
      const directory = path.join(output, route.slice(1));
      await mkdir(directory, { recursive: true });
      await writeFile(path.join(directory, 'index.html'), html);
    } else {
      const file = path.join(output, route.slice(1));
      await mkdir(path.dirname(file), { recursive: true });
      await pipeline(Readable.fromWeb(response.body), createWriteStream(file));
    }
  }
  await writeFile(path.join(output, 'index.html'),
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta http-equiv="refresh" content="0;url=/en/"><title>NB Coconut Charcoal Indonesia</title><a href="/en/">Open website</a></html>');
  console.log('Ekspor selesai (' + routes.size + ' halaman dan aset). Folder siap: ' + path.resolve(output));
} finally {
  await new Promise(resolve => server.close(resolve));
}
