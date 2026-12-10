import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { connectPostgres } from './postgres.mjs';
import { supabaseMediaFromEnv } from './supabase-media.mjs';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
export const cloud = Boolean(url);
export const readOnlyPreview = Boolean(process.env.VERCEL && !url);
const database = url ? connectPostgres(url) : null;
const objectStorage = database ? supabaseMediaFromEnv() : null;
const state = '.nb-content.json';
const sessions = new Map();
const rate = new Map();
const revisionKey = Symbol('revision');
export const chunkLimit = 3 * 1024 * 1024;
export class WriteConflict extends Error {}
export const digest = value => createHash('sha256').update(value).digest('hex');

export async function loadState(defaults) {
  if (database) {
    const {content, revision} = await database.load();
    const data = content ?? structuredClone(defaults);
    data[revisionKey] = revision;
    return data;
  }
  const raw = fs.existsSync(state) ? fs.readFileSync(state, 'utf8') : null;
  const data = raw ? JSON.parse(raw) : structuredClone(defaults);
  data[revisionKey] = raw === null ? null : digest(raw);
  return data;
}
export async function saveState(data) {
  if (database) {
    if (!await database.save(data,data[revisionKey])) throw new WriteConflict();
    return;
  }
  const revision = fs.existsSync(state) ? digest(fs.readFileSync(state,'utf8')) : null;
  if (revision !== data[revisionKey]) throw new WriteConflict();
  fs.writeFileSync(state + '.tmp', JSON.stringify(data,null,2));
  fs.renameSync(state + '.tmp', state);
}
export async function sessionExists(token, credential) {
  if (!token) return false;
  if (database) return database.session(digest(token),credential);
  const session = sessions.get(token);
  return Boolean(session && session.credential === credential && session.expires > Date.now());
}
export async function startSession(token, credential) {
  if (database) return database.startSession(digest(token),credential);
  for (const [key,value] of sessions) if (value.expires <= Date.now()) sessions.delete(key);
  sessions.set(token,{credential,expires:Date.now()+8*3600*1000});
}
export async function endSession(token) {
  if (database) return database.endSession(digest(token));
  sessions.delete(token);
}
export async function allowRequest(req,type,max) {
  const address = (process.env.VERCEL ? req.headers['x-vercel-forwarded-for'] : null) || req.socket.remoteAddress || 'unknown';
  const key = digest(type+':'+String(address).split(',')[0].trim());
  const bucket = Math.floor(Date.now()/900000);
  if (database) return database.rateLimit(key,bucket,max);
  for (const [key,value] of rate) if (value.bucket !== bucket) rate.delete(key);
  const hits = rate.get(key)?.hits ?? 0;
  if (hits >= max) return false;
  rate.set(key,{bucket,hits:hits+1});
  return true;
}
const mediaPath = id => path.join('.nb-uploads',id);
export async function writeMedia(id,bytes,type) {
  if (objectStorage) return objectStorage.write(id,bytes,type);
  if (database) return database.writeMedia(id,bytes);
  fs.mkdirSync('.nb-uploads',{recursive:true});
  fs.writeFileSync(mediaPath(id),bytes);
}
export async function deleteMedia(id) {
  if (objectStorage) await objectStorage.remove(id);
  if (database) return database.deleteMedia(id);
  fs.rmSync(mediaPath(id),{force:true});
}
export const signedMediaUrl = id => objectStorage?.signedUrl(id);
export async function mediaSize(id) {
  if (database) return database.mediaSize(id);
  return fs.existsSync(mediaPath(id)) ? fs.statSync(mediaPath(id)).size : null;
}
export async function* streamMedia(id,start,end) {
  if (!database) {
    yield* fs.createReadStream(mediaPath(id),{start,end});
    return;
  }
  for (let offset=start;offset<=end;offset+=1024*1024) {
    const bytes = await database.mediaPart(id,offset,Math.min(1024*1024,end-offset+1));
    if (!bytes?.length) throw new Error('Media disappeared during transfer');
    yield bytes;
  }
}
export const stagePart = (token,upload,part,bytes) => database.stagePart(digest(token),upload,part,bytes);
export const readParts = (token,upload) => database.readParts(digest(token),upload);
export const clearParts = (token,upload) => database.clearParts(digest(token),upload);
