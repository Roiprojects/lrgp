const { Client } = require('pg');

async function main() {
  const client = new Client({
    host: process.env.DB_HOST || process.env.PGHOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || process.env.PGPORT || '5432', 10),
    user: process.env.DB_USER || process.env.PGUSER || process.env.DB_USER || 'laksh950_lgp',
    password: process.env.DB_PASSWORD || process.env.PGPASSWORD || process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || process.env.PGDATABASE || process.env.DB_NAME || 'laksh950_lgp'
  });
  await client.connect();

  // Check if PostgREST might be available or if we need to set it up
  // Also check for any existing API endpoints
  const procs = await client.query(
    "SELECT proname FROM pg_proc WHERE pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public') ORDER BY proname LIMIT 20"
  );
  console.log('Functions:', procs.rows.map(r => r.proname).join(', '));

  // Check views
  const views = await client.query("SELECT viewname FROM pg_views WHERE schemaname = 'public'");
  console.log('Views:', views.rows.map(r => r.viewname).join(', ') || 'none');

  await client.end();
}

main().catch(e => { console.error(e); process.exit(1); });
