-- RioCP CMS schema. Existing records are preserved.
CREATE TABLE IF NOT EXISTS nb_site (id smallint PRIMARY KEY CHECK (id=1), revision integer NOT NULL DEFAULT 1, content jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS nb_sessions (token text PRIMARY KEY, credential text NOT NULL, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS nb_media (id text PRIMARY KEY, content bytea NOT NULL);
CREATE TABLE IF NOT EXISTS nb_upload_parts (owner text NOT NULL, upload text NOT NULL, part int NOT NULL CHECK(part BETWEEN 0 AND 8), content bytea NOT NULL, expires_at timestamptz NOT NULL DEFAULT now()+interval '1 hour', PRIMARY KEY(owner,upload,part));
CREATE TABLE IF NOT EXISTS nb_rate (key text NOT NULL, bucket bigint NOT NULL, hits int NOT NULL, PRIMARY KEY(key,bucket));
ALTER TABLE nb_site ENABLE ROW LEVEL SECURITY;
ALTER TABLE nb_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE nb_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE nb_upload_parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE nb_rate ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON nb_site, nb_sessions, nb_media, nb_upload_parts, nb_rate FROM PUBLIC;
