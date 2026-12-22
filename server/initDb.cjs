const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

function loadEnvFile() {
  const envPath = path.resolve(__dirname, '../.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

async function runSqlFile(client, filePath) {
  const sql = fs.readFileSync(filePath, 'utf8');
  await client.query(sql);
}

async function runDbMigrationsAndSeed(pool) {
  const schemaFile = path.resolve(__dirname, '../database/01_schema_and_storage.sql');
  const seedFile = path.resolve(__dirname, '../database/02_seed_data.sql');

  const client = await pool.connect();
  try {
    if (fs.existsSync(schemaFile)) {
      await runSqlFile(client, schemaFile);
      console.log('[PostgreSQL] Schema & storage buckets verified from database/01_schema_and_storage.sql');
    }
    if (fs.existsSync(seedFile)) {
      await runSqlFile(client, seedFile);
      console.log('[PostgreSQL] Idempotent seed data verified from database/02_seed_data.sql');
    }
  } finally {
    client.release();
  }
}

if (require.main === module) {
  loadEnvFile();
  (async () => {
    const connectionString =
      (process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRESQL_URL || '').trim();
    const hosts = [process.env.DB_HOST || process.env.PGHOST || '127.0.0.1', process.env.DB_FALLBACK_HOST || 'localhost']
      .map((h) => (h || '').trim())
      .filter(Boolean);
    const uniqueHosts = [...new Set(hosts)];
    const port = parseInt(process.env.DB_PORT || process.env.PGPORT || '5432', 10);
    const database = process.env.DB_NAME || process.env.PGDATABASE || 'laksh950_lgp';
    const user = process.env.DB_USER || process.env.PGUSER || 'laksh950_lgp';
    const password = process.env.DB_PASSWORD || process.env.PGPASSWORD || '';
    const sslEnabled =
      String(process.env.DB_SSL || process.env.PGSSL || 'false').toLowerCase() === 'true' ||
      (connectionString ? connectionString.includes('sslmode=require') : false);
    const ssl = sslEnabled ? { rejectUnauthorized: false } : false;

    let pool = null;
    if (connectionString) {
      const candidate = new Pool({ connectionString, ssl, connectionTimeoutMillis: 8000 });
      try {
        await candidate.query('SELECT 1');
        console.log('[PostgreSQL] Connected via DATABASE_URL');
        pool = candidate;
      } catch (err) {
        console.warn(`[PostgreSQL] Could not connect via DATABASE_URL: ${err.message}`);
        await candidate.end().catch(() => {});
      }
    }
    if (!pool) {
      for (const host of uniqueHosts) {
        const candidate = new Pool({ host, port, database, user, password, ssl, connectionTimeoutMillis: 8000 });
        try {
          await candidate.query('SELECT 1');
          console.log(`[PostgreSQL] Connected to ${database} @ ${host}:${port} as ${user}`);
          pool = candidate;
          break;
        } catch (err) {
          console.warn(`[PostgreSQL] Could not connect to ${host}:${port}: ${err.message}`);
          await candidate.end().catch(() => {});
        }
      }
    }

    if (!pool) {
      console.error('[PostgreSQL] Failed to connect to any configured DB host.');
      process.exit(1);
    }

    try {
      await runDbMigrationsAndSeed(pool);
      const tables = await pool.query(`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        ORDER BY table_name
      `);
      console.log(`[PostgreSQL] Public tables (${tables.rows.length}): ${tables.rows.map((r) => r.table_name).join(', ')}`);
      const buckets = await pool.query('SELECT id, name, public FROM public.storage_buckets ORDER BY id');
      console.log(`[PostgreSQL] Storage buckets (${buckets.rows.length}): ${buckets.rows.map((r) => r.id).join(', ')}`);
    } finally {
      await pool.end();
    }
  })().catch((err) => {
    console.error('[PostgreSQL] Init failed:', err);
    process.exit(1);
  });
}

module.exports = { runDbMigrationsAndSeed };
