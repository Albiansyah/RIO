export function supabaseMediaFromEnv(env = process.env) {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key, SUPABASE_STORAGE_BUCKET: bucket = 'nb-media' } = env;
  if (Boolean(url) !== Boolean(key)) throw new Error('Lengkapi SUPABASE_URL dan SUPABASE_SECRET_KEY.');
  return url ? connectSupabaseMedia(url, key, bucket) : null;
}

export function connectSupabaseMedia(projectUrl, key, bucket) {
  const project = new URL(projectUrl);
  if (project.protocol !== 'https:' || project.username || project.password ||
      project.pathname !== '/' || !/^[a-zA-Z0-9_-]+$/.test(bucket)) {
    throw new Error('Konfigurasi Supabase Storage tidak valid.');
  }
  const base = new URL('/storage/v1/', project);
  const object = id => encodeURIComponent(bucket) + '/' + encodeURIComponent(id);

  async function request(path, { method, body, type, missing = false, existing = false }) {
    const response = await fetch(new URL(path, base), {
      method, body, redirect: 'error', signal: AbortSignal.timeout(45000),
      headers: { apikey: key, ...(type ? { 'Content-Type': type } : {}) }
    });
    if (response.ok) return response;
    const error = await response.json().catch(() => ({}));
    const status = String(error.statusCode ?? response.status);
    if ((missing && status === '404') ||
        (existing && (status === '409' || error.code === 'ResourceAlreadyExists' || error.error === 'Duplicate'))) return null;
    throw new Error('Supabase Storage ' + method + ' gagal (HTTP ' + response.status + ').');
  }

  return {
    async ensurePrivateBucket() {
      const bucketPath = 'bucket/' + encodeURIComponent(bucket);
      let response = await request(bucketPath, { method: 'GET', missing: true });
      if (!response) {
        const created = await request('bucket', {
          method: 'POST', type: 'application/json', existing: true,
          body: JSON.stringify({ id: bucket, name: bucket, public: false, file_size_limit: 25 * 1024 * 1024 })
        });
        await created?.body?.cancel();
        response = await request(bucketPath, { method: 'GET' });
      }
      const config = await response.json();
      if (config.public !== false) throw new Error('Bucket ' + bucket + ' harus private.');
      if (config.file_size_limit != null && config.file_size_limit < 25 * 1024 * 1024)
        throw new Error('Batas bucket ' + bucket + ' harus minimal 25 MiB.');
    },
    async write(id, bytes, type, { existing = false } = {}) {
      const response = await request('object/' + object(id), { method: 'POST', body: bytes, type, existing });
      await response?.body?.cancel();
      return Boolean(response);
    },
    async remove(id) {
      const response = await request('object/' + encodeURIComponent(bucket), {
        method: 'DELETE', body: JSON.stringify({ prefixes: [id] }), type: 'application/json', missing: true
      });
      await response?.body?.cancel();
    },
    async signedUrl(id) {
      const response = await request('object/sign/' + object(id), {
        method: 'POST', body: JSON.stringify({ expiresIn: 3600 }), type: 'application/json', missing: true
      });
      if (!response) return null;
      const { signedURL } = await response.json();
      if (typeof signedURL !== 'string' || !signedURL.startsWith('/object/sign/'))
        throw new Error('URL media Supabase tidak valid.');
      return new URL('storage/v1' + signedURL, project).href;
    }
  };
}
