import { Pool } from 'pg';
const schema = `
CREATE TABLE IF NOT EXISTS nb_site (id smallint PRIMARY KEY CHECK (id=1), revision integer NOT NULL DEFAULT 1, content jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS nb_sessions (token text PRIMARY KEY, credential text NOT NULL, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS nb_media (id text PRIMARY KEY, content bytea NOT NULL);
CREATE TABLE IF NOT EXISTS nb_upload_parts (owner text NOT NULL, upload text NOT NULL, part int NOT NULL CHECK(part BETWEEN 0 AND 8), content bytea NOT NULL, expires_at timestamptz NOT NULL DEFAULT now()+interval '1 hour', PRIMARY KEY(owner,upload,part));
CREATE TABLE IF NOT EXISTS nb_rate (key text NOT NULL, bucket bigint NOT NULL, hits int NOT NULL, PRIMARY KEY(key,bucket));`;

export function createPostgresStore(pool) {
  let ready;
  async function query(text, values) {
    ready ??= (async () => {
      const connection = await pool.connect();
      try {
        await connection.query('BEGIN');
        await connection.query('SELECT pg_advisory_xact_lock(74094831)');
        await connection.query(schema);
        await connection.query('COMMIT');
      } catch (error) {
        await connection.query('ROLLBACK');
        throw error;
      } finally { connection.release(); }
    })().catch(error => { ready = null; throw error; });
    await ready;
    return pool.query(text, values);
  }
  return {
    async load() {
      return (await query('SELECT revision, content FROM nb_site WHERE id=1')).rows[0] ?? { revision: 0, content: null };
    },
    async save(data, revision) {
      const json = JSON.stringify(data);
      const result = revision === 0 ? await query('INSERT INTO nb_site (id,content) VALUES (1,$1::jsonb) ON CONFLICT DO NOTHING',[json]) :
        await query('UPDATE nb_site SET content=$1::jsonb, revision=revision+1 WHERE id=1 AND revision=$2',[json,revision]);
      return result.rowCount === 1;
    },
    async session(token, credential) {
      return (await query('SELECT 1 FROM nb_sessions WHERE token=$1 AND credential=$2 AND expires_at>now()', [token,credential])).rowCount === 1;
    },
    async startSession(token, credential) {
      await query('DELETE FROM nb_sessions WHERE expires_at<=now()');
      await query("INSERT INTO nb_sessions VALUES ($1,$2,now()+interval '8 hours') ON CONFLICT(token) DO UPDATE SET credential=EXCLUDED.credential, expires_at=EXCLUDED.expires_at", [token,credential]);
    },
    endSession: token => query('DELETE FROM nb_sessions WHERE token=$1', [token]),
    async rateLimit(key, bucket, max) {
      await query('DELETE FROM nb_rate WHERE bucket<$1', [bucket-2]);
      return (await query('INSERT INTO nb_rate VALUES ($1,$2,1) ON CONFLICT(key,bucket) DO UPDATE SET hits=nb_rate.hits+1 WHERE nb_rate.hits<$3 RETURNING hits',[key,bucket,max])).rowCount === 1;
    },
    writeMedia: (id, bytes) => query('INSERT INTO nb_media VALUES ($1,$2) ON CONFLICT DO NOTHING', [id,bytes]),
    async mediaSize(id) {
      return (await query('SELECT octet_length(content) AS size FROM nb_media WHERE id=$1',[id])).rows[0]?.size ?? null;
    },
    async mediaPart(id, start, size) {
      return (await query('SELECT substring(content FROM $2 FOR $3) AS bytes FROM nb_media WHERE id=$1',[id,start+1,size])).rows[0]?.bytes;
    },
    deleteMedia: id => query('DELETE FROM nb_media WHERE id=$1',[id]),
    async stagePart(owner, upload, part, bytes) {
      if (part === 0) await query('DELETE FROM nb_upload_parts WHERE expires_at<=now()');
      await query('INSERT INTO nb_upload_parts (owner,upload,part,content) VALUES ($1,$2,$3,$4) ON CONFLICT(owner,upload,part) DO UPDATE SET content=EXCLUDED.content, expires_at=EXCLUDED.expires_at',[owner,upload,part,bytes]);
    },
    async readParts(owner, upload) {
      return (await query('SELECT part,content FROM nb_upload_parts WHERE owner=$1 AND upload=$2 AND expires_at>now() ORDER BY part',[owner,upload])).rows;
    },
    clearParts: (owner, upload) => query('DELETE FROM nb_upload_parts WHERE owner=$1 AND upload=$2',[owner,upload])
  };
}

export function connectPostgres(connectionString) {
  const pool = new Pool({ connectionString, max:4, allowExitOnIdle:true, idleTimeoutMillis:10000,
    connectionTimeoutMillis:8000, query_timeout:15000 });
  pool.on('error', error => console.error('PostgreSQL pool error:', error.code ?? error.name));
  return createPostgresStore(pool);
}
