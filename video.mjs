import fs from 'node:fs';
import path from 'node:path';
import { esc } from './html.mjs';

export const videoLimit = 25 * 1024 * 1024;
export const videoPattern = /^[a-f0-9]{32}\.(mp4|webm)$/;

export function videoFormat(bytes) {
  if (bytes.length > 12 && bytes.toString('ascii', 4, 8) === 'ftyp') return 'mp4';
  if (bytes.length > 16 && bytes.subarray(0, 4).toString('hex') === '1a45dfa3' && bytes.subarray(4, 128).includes('webm')) return 'webm';
}

export function videoPath(id) {
  return path.join('.nb-uploads', id);
}

export function videoPlayer(id, label, poster = '') {
  if (!videoPattern.test(id ?? '')) return '';
  return '<video class="section-video" controls playsinline preload="none" aria-label="' + esc(label) +
    '" src="/video/' + id + '"' +
    (poster ? ' poster="/photo/' + encodeURIComponent(poster) + '"' : '') + '></video>';
}

export function serveVideo(req, res, id) {
  const file = videoPath(id);
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
  if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
  const size = fs.statSync(file).size;
  const headers = { 'Content-Type': id.endsWith('.mp4') ? 'video/mp4' : 'video/webm',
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
  const stream = fs.createReadStream(file, { start, end });
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}

