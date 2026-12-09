import fs from 'node:fs';
import { connectPostgres } from '../postgres.mjs';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) throw new Error('Set DATABASE_URL or POSTGRES_URL for the target database.');
if (!process.argv.includes('--apply')) throw new Error('Re-run with --apply to import local content and uploads.');
const data = JSON.parse(fs.readFileSync('.nb-content.json', 'utf8'));
if (!Array.isArray(data.sections) || !Array.isArray(data.photos) || !Array.isArray(data.products))
  throw new Error('Invalid local CMS data.');
const snapshot = [data, data.published].filter(Boolean);
const ids = [...new Set([
  ...data.photos,
  ...(data.videos ?? []).map(video => video.id),
  ...snapshot.flatMap(site => [
    ...Object.values(site.branding ?? {}),
    ...[...site.sections, ...site.products, ...(site.articles ?? [])].flatMap(item =>
      [item.image, item.video, item.details?.labPhoto, item.details?.packagePhoto]),
    ...(site.features?.heroPhotos ?? []), site.features?.shippingPhoto,
    ...(site.features?.partners ?? []).map(item => item.logo)
  ])
].filter(id => /^[a-f0-9]{32}\.(jpeg|png|webp|mp4|webm)$/.test(id ?? '')))];

for (const id of ids) if (!fs.existsSync('.nb-uploads/' + id)) throw new Error('Local media missing: ' + id);
const db = connectPostgres(url);
if ((await db.load()).revision !== 0) throw new Error('The target database already has content. Import was cancelled.');
for (const id of ids) await db.writeMedia(id, fs.readFileSync('.nb-uploads/' + id));
if (!await db.save(data, 0)) throw new Error('Database changed during import. Existing content was preserved.');
console.log('Imported local CMS and ' + ids.length + ' media files.');

