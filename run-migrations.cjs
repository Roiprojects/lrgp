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

  const migrationsDir = path.join(__dirname, 'supabase', 'migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  console.log(`Running ${files.length} migrations...\n`);

  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    let sql = fs.readFileSync(filePath, 'utf-8');

    // Remove only Supabase-specific storage and auth parts
    sql = sql.replace(/INSERT INTO storage\.buckets[^;]+;?/g, '');
    sql = sql.replace(/CREATE POLICY[^;]+;/g, '');
    sql = sql.replace(/ALTER TABLE\s+public\.\w+[^;]*ENABLE ROW LEVEL SECURITY;?/g, '');

    try {
      await client.query(sql);
      console.log(`  [OK] ${file}`);
    } catch (e) {
      console.log(`  [ERR] ${file}: ${e.message.substring(0, 200)}`);
    }
  }

  // Verify
  const tables = await client.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename");
  console.log(`\n=== Tables (${tables.rows.length}): ===`);
  tables.rows.forEach(t => console.log(`  ${t.tablename}`));

  const keyTables = ['admin_users','categories','products','enquiries','banners',
    'page_content','price_settings','store_locations','site_settings',
    'jewelry_schemes','saree_categories','saree_products','silver_categories','silver_products'];

  console.log('\n=== Data: ===');
  for (const tbl of keyTables) {
    try {
      const r = await client.query(`SELECT count(*) as cnt FROM "${tbl}"`);
      console.log(`  ${tbl}: ${r.rows[0].cnt} rows`);
    } catch (e) {
      console.log(`  ${tbl}: NOT FOUND`);
    }
  }

  console.log('\n=== Done! ===');
  await client.end();
}

main().catch(e => { console.error('Fatal:', e.message); process.exit(1); });
