import { connectPostgres } from '../postgres.mjs';
import { supabaseMediaFromEnv } from '../supabase-media.mjs';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const storage = supabaseMediaFromEnv();
if (!url || !storage)
  throw new Error('Isi DATABASE_URL, SUPABASE_URL, dan SUPABASE_SECRET_KEY di environment.');

const database = connectPostgres(url);
await database.load();
await storage.ensurePrivateBucket();
console.log('Koneksi PostgreSQL, tabel CMS, dan bucket private Supabase siap.');
