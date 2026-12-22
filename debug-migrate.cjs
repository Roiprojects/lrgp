const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const DB_CONFIG = {
  host: process.env.DB_HOST || process.env.PGHOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || process.env.PGPORT || '5432', 10),
  user: process.env.DB_USER || process.env.PGUSER || process.env.DB_USER || 'laksh950_lgp',
  password: process.env.DB_PASSWORD || process.env.PGPASSWORD || process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || process.env.PGDATABASE || process.env.DB_NAME || 'laksh950_lgp'
};

async function main() {
  const client = new Client(DB_CONFIG);
  await client.connect();

  console.log('Connected to:', DB_CONFIG.database);
  const schema = await client.query('SELECT current_schema()');
  console.log('Current schema:', schema.rows[0].current_schema);
  const searchPath = await client.query('SHOW search_path');
  console.log('Search path:', searchPath.rows[0].search_path);

  // Check existing tables first
  const existing = await client.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename");
  console.log(`Existing tables: ${existing.rows.length}`);
  existing.rows.forEach(t => console.log(`  ${t.tablename}`));

  console.log('\nRunning first migration...\n');

  const filePath = path.join(__dirname, 'supabase', 'migrations', '20250718140913-450b7359-55b3-4722-a75d-21ad7a75a75c.sql');
  const sql = fs.readFileSync(filePath, 'utf-8');

  const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
  console.log(`Found ${statements.length} statements`);

  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i];
    if (!stmt || stmt.startsWith('--')) continue;
    try {
      await client.query(stmt);
      console.log(`  Statement ${i + 1}: OK`);
    } catch (e) {
      console.log(`  Statement ${i + 1}: ERROR - ${e.message.substring(0, 150)}`);
      console.log(`    SQL: ${stmt.substring(0, 100)}...`);
    }
  }

  await client.end();
}

main().catch(e => { console.error('Fatal:', e.message); process.exit(1); });
