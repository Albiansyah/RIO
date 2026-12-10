import { Readable } from 'node:stream';
import { mediaSize, signedMediaUrl, streamMedia } from './storage.mjs';
import { esc } from './html.mjs';

export const videoLimit = 25 * 1024 * 1024;
export const videoPattern = /^[a-f0-9]{32}\.(mp4|webm)$/;

export function videoFormat(bytes) {
  if (bytes.length > 12 && bytes.toString('ascii', 4, 8) === 'ftyp') return 'mp4';
  if (bytes.length > 16 && bytes.subarray(0, 4).toString('hex') === '1a45dfa3' && bytes.subarray(4, 128).includes('webm')) return 'webm';
}

export function videoPlayer(id, label, poster = '') {
  if (!videoPattern.test(id ?? '')) return '';
  return '<video class="section-video" controls playsinline preload="none" aria-label="' + esc(label) +
    '" src="/video/' + id + '"' +
    (poster ? ' poster="/photo/' + encodeURIComponent(poster) + '"' : '') + '></video>';
}

export async function serveMedia(req, res, id, type) {
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
  const location = await signedMediaUrl(id);
  if (location) {
    res.writeHead(307, { Location: location, 'Cache-Control': 'private, no-store' }).end();
    return;
  }
  const size = await mediaSize(id);
  if (!size) { res.writeHead(404).end(); return; }
  const headers = { 'Content-Type': type,
    'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' };
  let start = 0;
  let end = size - 1;
  const range = req.headers.range;
  if (range) {
    const parts = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!parts || (!parts[1] && !parts[2])) { res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end(); return; }
    if (parts[1]) {
      start = Number(parts[1]);
      if (parts[2]) end = Math.min(end, Number(parts[2]));
    } else start = Math.max(0, size - Number(parts[2]));
    if (start > end || start >= size) { res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end(); return; }
    headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
  }
  headers['Content-Length'] = end - start + 1;
  res.writeHead(range ? 206 : 200, headers);
  if (req.method === 'HEAD') { res.end(); return; }
  const stream = Readable.from(streamMedia(id, start, end), { objectMode: false });
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}
