const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Load environment variables from .env (strictly without overriding existing process env)
(function loadDotEnv() {
  const envPath = path.resolve(__dirname, '../.env');
  if (!fs.existsSync(envPath)) return;
  try {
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
  } catch (e) {
    console.warn('Warning: could not parse .env file:', e.message);
  }
})();

const { Pool } = require('pg');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { handleLocalRest, ensureStoreLoaded, saveStore } = require('./localStore.cjs');
const { runDbMigrationsAndSeed } = require('./initDb.cjs');

const app = express();

const allowedOriginsRaw = (process.env.ALLOWED_ORIGINS || '*').trim();
const corsOrigin =
  !allowedOriginsRaw || allowedOriginsRaw === '*'
    ? true
    : allowedOriginsRaw.split(',').map((o) => o.trim()).filter(Boolean);

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: '25mb' }));
app.use('/lovable-uploads', express.static(path.join(__dirname, '../public/lovable-uploads')));

// PostgreSQL connection config strictly managed via .env (defaults to 127.0.0.1 / localhost)
const connectionString =
  (process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRESQL_URL || '').trim();
const dbHosts = [process.env.DB_HOST || process.env.PGHOST || '127.0.0.1', process.env.DB_FALLBACK_HOST || 'localhost']
  .map((h) => (h || '').trim())
  .filter(Boolean);
const uniqueDbHosts = [...new Set(dbHosts)];
const dbPort = parseInt(process.env.DB_PORT || process.env.PGPORT || '5432', 10);
const dbName = (process.env.DB_NAME || process.env.PGDATABASE || 'laksh950_lgp').trim();
const dbUser = (process.env.DB_USER || process.env.PGUSER || 'laksh950_lgp').trim();
const dbPassword = process.env.DB_PASSWORD ?? process.env.PGPASSWORD ?? '';
const sslEnabled =
  String(process.env.DB_SSL || process.env.PGSSL || 'false').toLowerCase() === 'true' ||
  (connectionString ? connectionString.includes('sslmode=require') : false);
const dbSsl = sslEnabled ? { rejectUnauthorized: false } : false;

function createPool(host) {
  const poolConfig = connectionString
    ? {
        connectionString,
        ssl: dbSsl,
        max: parseInt(process.env.DB_POOL_MAX || '20', 10),
        connectionTimeoutMillis: parseInt(process.env.DB_CONNECT_TIMEOUT_MS || '4000', 10),
        idleTimeoutMillis: 30000,
      }
    : {
        host: host || '127.0.0.1',
        port: dbPort,
        user: dbUser,
        password: dbPassword,
        database: dbName,
        ssl: dbSsl,
        max: parseInt(process.env.DB_POOL_MAX || '20', 10),
        connectionTimeoutMillis: parseInt(process.env.DB_CONNECT_TIMEOUT_MS || '4000', 10),
        idleTimeoutMillis: 30000,
      };
  const p = new Pool(poolConfig);
  p.on('error', (err) => {
    console.error(`[PostgreSQL pool error @ ${connectionString ? 'DATABASE_URL' : host}]:`, err.message);
  });
  return p;
}

let pool = uniqueDbHosts.length > 0 ? createPool(uniqueDbHosts[0]) : null;
let dbAvailable = false;
let activeDbHost = uniqueDbHosts[0] || '';
let lastDbError = '';

const DEFAULT_BUCKETS = [
  { id: 'product-images', name: 'product-images', public: true, file_size_limit: 10485760 },
  { id: 'admin-images', name: 'admin-images', public: true, file_size_limit: 10485760 },
  { id: 'scheme-images', name: 'scheme-images', public: true, file_size_limit: 10485760 },
  { id: 'fashion-images', name: 'fashion-images', public: true, file_size_limit: 10485760 },
  { id: 'banner-images', name: 'banner-images', public: true, file_size_limit: 15728640 },
  { id: 'category-images', name: 'category-images', public: true, file_size_limit: 10485760 },
  { id: 'store-images', name: 'store-images', public: true, file_size_limit: 10485760 },
];

async function initDatabase() {
  ensureStoreLoaded();
  if (!dbName || !dbUser || uniqueDbHosts.length === 0) {
    lastDbError = 'Missing DB_HOST / DB_NAME / DB_USER in .env';
    console.warn(`[PostgreSQL] ${lastDbError}. Serving from local fallback store.`);
    return;
  }

  for (const host of uniqueDbHosts) {
    const candidate = createPool(host);
    try {
      const client = await candidate.connect();
      client.release();
      if (pool && pool !== candidate) {
        pool.end().catch(() => {});
      }
      pool = candidate;
      activeDbHost = host;
      dbAvailable = true;
      lastDbError = '';
      console.log(`[PostgreSQL] Connected directly to database "${dbName}" @ ${host}:${dbPort} as "${dbUser}"`);
      try {
        await runDbMigrationsAndSeed(pool);
      } catch (migErr) {
        console.warn('[PostgreSQL] Schema/seed verification warning:', migErr.message);
      }
      return;
    } catch (err) {
      lastDbError = `${host}:${dbPort} -> ${err.message}`;
      console.warn(`[PostgreSQL] Could not connect to ${lastDbError}`);
      candidate.end().catch(() => {});
    }
  }

  dbAvailable = false;
  console.warn(
    `[PostgreSQL] All configured hosts unreachable (${lastDbError}). ` +
    `Running with local fallback store (server/data/local_store.json) until PostgreSQL is reachable.`
  );
}

initDatabase();

async function query(sql, params) {
  const client = await pool.connect();
  try {
    return await client.query(sql, params);
  } finally {
    client.release();
  }
}

const TABLES = [
  'admin_users',
  'banners',
  'categories',
  'enquiries',
  'fashion_categories',
  'fashion_subcategories',
  'fashion_products',
  'fashion_banners',
  'fashion_age_groups',
  'fashion_sizes',
  'fashion_colors',
  'fashion_fabrics',
  'fashion_filters',
  'fashion_collections',
  'jewelry_schemes',
  'page_content',
  'price_settings',
  'products',
  'saree_categories',
  'saree_products',
  'silver_categories',
  'silver_products',
  'site_settings',
  'store_locations',
  'storage_buckets',
  'storage_objects',
];

const JSONB_COLS = new Set(['variants', 'color_options', 'hours', 'metadata']);
const RELATION_KEYS = new Set([
  'categories',
  'silver_categories',
  'saree_categories',
  'fashion_categories',
  'fashion_subcategories',
]);
const UUID_FK_COLS = new Set([
  'parent_id',
  'category_id',
  'subcategory_id',
  'sub_subcategory_id',
  'silver_category_id',
  'saree_category_id',
]);
const TEXT_ARRAY_COLS = new Set([
  'features',
  'gallery_images',
  'product_features',
  'tags',
  'size_ids',
  'color_ids',
  'allowed_mime_types',
]);

function safeDecode(str) {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

function sanitizeColumnName(col) {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(col)) {
    throw new Error(`Invalid column identifier: ${col}`);
  }
  return `"${col}"`;
}

function sanitizePgValue(table, key, val) {
  if (val === undefined) return undefined;
  if (val === null) return null;
  if (val === '' && !table.startsWith('fashion_') && UUID_FK_COLS.has(key)) {
    return null;
  }
  if (JSONB_COLS.has(key)) {
    return typeof val === 'string' ? val : JSON.stringify(val);
  }
  if (TEXT_ARRAY_COLS.has(key)) {
    if (Array.isArray(val)) return val.map((x) => String(x));
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed || trimmed === '{}') return [];
      return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return [];
  }
  return val;
}

function sanitizePgRow(table, row) {
  const clean = {};
  for (const [k, v] of Object.entries(row || {})) {
    if (v === undefined) continue;
    if (RELATION_KEYS.has(k) && typeof v === 'object' && v !== null) continue;
    clean[k] = sanitizePgValue(table, k, v);
  }
  return clean;
}

function parseFilters(queryObj, startParamIdx = 1) {
  const where = [];
  const params = [];
  const orderBy = [];
  let idx = startParamIdx;

  for (const [key, rawValue] of Object.entries(queryObj || {})) {
    if (key === 'select' || key === 'limit' || key === 'offset') continue;

    if (key === 'order') {
      const parts = String(rawValue).split('.');
      const col = sanitizeColumnName(parts[0]);
      const dir = (parts[1] || 'asc').toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
      orderBy.push(`${col} ${dir}`);
      continue;
    }

    const value = String(rawValue);

    if (key === 'or') {
      const cleaned = safeDecode(value).replace(/^\(|\)$/g, '');
      const conditions = cleaned
        .split(',')
        .map((c) => {
          const cm = c.trim().match(/^(\w+)\.(eq|neq|gt|gte|lt|lte|like|ilike)\.(.+)$/);
          if (!cm) return null;
          const [, col, sop, sval] = cm;
          const qCol = sanitizeColumnName(col);
          const sqlOp =
            sop === 'neq' ? '!='
            : sop === 'gt' ? '>'
            : sop === 'gte' ? '>='
            : sop === 'lt' ? '<'
            : sop === 'lte' ? '<='
            : sop === 'like' ? 'LIKE'
            : sop === 'ilike' ? 'ILIKE'
            : '=';
          params.push(safeDecode(sval));
          return `${qCol} ${sqlOp} $${idx++}`;
        })
        .filter(Boolean);
      if (conditions.length > 0) where.push(`(${conditions.join(' OR ')})`);
      continue;
    }

    const qKey = sanitizeColumnName(key);

    const notMatch = value.match(/^not\.(is|eq|neq|like|ilike)\.(.+)$/);
    if (notMatch) {
      const [, nop, nval] = notMatch;
      if (nop === 'is' && nval === 'null') {
        where.push(`${qKey} IS NOT NULL`);
      } else if (nop === 'eq') {
        params.push(safeDecode(nval));
        where.push(`${qKey} != $${idx++}`);
      } else if (nop === 'ilike' || nop === 'like') {
        params.push(safeDecode(nval));
        where.push(`${qKey} NOT ${nop.toUpperCase()} $${idx++}`);
      }
      continue;
    }

    const match = value.match(/^(eq|neq|gt|gte|lt|lte|like|ilike|in|is)\.(.+)$/);
    if (match) {
      const [, op, rawVal] = match;
      const val = safeDecode(rawVal);
      if (op === 'in') {
        const cleaned = val.replace(/^\(|\)$/g, '');
        const vals = cleaned.split(',').map((v) => v.trim()).filter(Boolean);
        if (vals.length === 0) {
          where.push('1 = 0');
        } else {
          const placeholders = vals.map((v) => {
            params.push(v);
            return `$${idx++}`;
          });
          where.push(`${qKey} IN (${placeholders.join(', ')})`);
        }
      } else if (op === 'is') {
        if (val === 'null') where.push(`${qKey} IS NULL`);
        else if (val === 'not.null') where.push(`${qKey} IS NOT NULL`);
        else if (val === 'true') where.push(`${qKey} IS TRUE`);
        else if (val === 'false') where.push(`${qKey} IS FALSE`);
      } else if (op === 'like' || op === 'ilike') {
        params.push(val);
        where.push(`${qKey} ${op.toUpperCase()} $${idx++}`);
      } else {
        const sqlOp =
          op === 'neq' ? '!='
          : op === 'gt' ? '>'
          : op === 'gte' ? '>='
          : op === 'lt' ? '<'
          : op === 'lte' ? '<='
          : '=';
        params.push(val);
        where.push(`${qKey} ${sqlOp} $${idx++}`);
      }
    } else {
      params.push(safeDecode(value));
      where.push(`${qKey} = $${idx++}`);
    }
  }

  return { where, params, orderBy, nextParamIdx: idx };
}

function parseSelect(selectStr) {
  if (!selectStr || selectStr === '*') return { baseCols: '*', relations: [] };

  const relations = [];
  let cleaned = String(selectStr).replace(/(\w+)\s*\(([^)]*)\)/g, (_, relTable, subCols) => {
    relations.push({ table: relTable, cols: subCols ? subCols.trim() : '*' });
    return '';
  });

  const cols = cleaned
    .split(',')
    .map((c) => c.trim())
    .filter((c) => c && c !== '');

  if (cols.length === 0 || cols.includes('*')) {
    return { baseCols: '*', relations };
  }

  return {
    baseCols: cols.map((c) => sanitizeColumnName(c)).join(', '),
    relations,
  };
}

// Only rewrite legacy external supabase.co URLs; NEVER touch our own PostgreSQL /storage/v1/object/public/* URLs!
function normalizeRowImages(row) {
  if (!row || typeof row !== 'object') return row;
  const rewriteLegacyUrl = (img) => {
    if (typeof img !== 'string') return img;
    if (img.startsWith('/storage/v1/object/public/') || img.startsWith('/lovable-uploads/')) {
      return img;
    }
    if (img.includes('supabase.co')) {
      if (img.includes('product-images/products/')) {
        const m = img.match(/product-images\/products\/([^/?#]+)/);
        if (m) return `/lovable-uploads/products/${m[1]}`;
      }
      if (img.includes('product-images/silver-products/')) {
        const m = img.match(/product-images\/silver-products\/([^/?#]+)/);
        if (m) return `/lovable-uploads/silver-products/${m[1]}`;
      }
      if (img.includes('store-images/')) {
        const m = img.match(/store-images\/([^/?#]+)/);
        if (m) return `/lovable-uploads/store/${m[1]}`;
      }
    }
    return img;
  };

  for (const key of ['main_image', 'image_url', 'image', 'banner_url', 'image_desktop', 'image_tablet', 'image_mobile']) {
    if (typeof row[key] === 'string') {
      row[key] = rewriteLegacyUrl(row[key]);
    }
  }
  if (Array.isArray(row.gallery_images)) {
    row.gallery_images = row.gallery_images.map(rewriteLegacyUrl);
  }
  return row;
}

// ============================================================================
// REST API FOR ALL POSTGRESQL TABLES (/rest/v1/:table)
// ============================================================================

app.all('/rest/v1/:table', async (req, res) => {
  const { table } = req.params;
  if (!TABLES.includes(table)) {
    return res.status(404).json({ message: `Table "${table}" not found`, code: '42P01' });
  }

  // Never dump raw BYTEA binary content on generic REST list queries
  const effectiveQuery = { ...req.query };
  if (table === 'storage_objects' && (!effectiveQuery.select || effectiveQuery.select === '*')) {
    effectiveQuery.select = 'id,bucket_id,name,mime_type,size_bytes,metadata,created_at,updated_at';
  }

  if (!dbAvailable) {
    const localResult = handleLocalRest(table, req.method, effectiveQuery, req.body);
    if (localResult.error) {
      return res.status(localResult.status).json(localResult.error);
    }
    if (req.method === 'HEAD') {
      const count = localResult.count || 0;
      res.set('Content-Range', `0-${Math.max(0, count - 1)}/${count}`);
      res.set('X-Total-Count', String(count));
      return res.status(200).end();
    }
    return res.status(localResult.status).json(localResult.rows);
  }

  try {
    switch (req.method) {
      case 'GET': {
        const { baseCols, relations } = parseSelect(effectiveQuery.select);
        const { where, params, orderBy } = parseFilters(effectiveQuery);

        let sql = `SELECT ${baseCols} FROM public."${table}"`;
        if (where.length > 0) sql += ` WHERE ${where.join(' AND ')}`;
        if (orderBy.length > 0) sql += ` ORDER BY ${orderBy.join(', ')}`;
        if (effectiveQuery.limit) sql += ` LIMIT ${parseInt(effectiveQuery.limit, 10)}`;
        if (effectiveQuery.offset) sql += ` OFFSET ${parseInt(effectiveQuery.offset, 10)}`;

        const result = await query(sql, params);
        let rows = result.rows || [];

        if (relations.length > 0 && rows.length > 0) {
          for (const rel of relations) {
            if (TABLES.includes(rel.table)) {
              try {
                const relRes = await query(`SELECT * FROM public."${rel.table}"`);
                const relMap = new Map((relRes.rows || []).map((r) => [String(r.id), r]));
                rows = rows.map((row) => {
                  let fkVal =
                    row[`${rel.table.replace(/s$/, '')}_id`] ||
                    row[`${rel.table}_id`] ||
                    row.category_id ||
                    row.subcategory_id;

                  if (rel.table === 'silver_categories') fkVal = row.silver_category_id || row.category_id;
                  if (rel.table === 'saree_categories') fkVal = row.saree_category_id || row.category_id;
                  if (rel.table === 'fashion_categories') fkVal = row.category_id || row.fashion_category_id;
                  if (rel.table === 'fashion_subcategories') fkVal = row.subcategory_id;
                  if (rel.table === 'categories') fkVal = row.category_id;

                  return {
                    ...row,
                    [rel.table]: (fkVal && relMap.get(String(fkVal))) || null,
                  };
                });
              } catch (relErr) {
                console.error(`Relation join warning for ${rel.table}:`, relErr.message);
              }
            }
          }
        }

        res.json(rows.map(normalizeRowImages));
        break;
      }

      case 'HEAD': {
        const { where, params } = parseFilters(effectiveQuery);
        let sql = `SELECT count(*) FROM public."${table}"`;
        if (where.length > 0) sql += ` WHERE ${where.join(' AND ')}`;
        const result = await query(sql, params);
        const count = Number(result.rows[0]?.count || 0);
        res.set('Content-Range', `0-${Math.max(0, count - 1)}/${count}`);
        res.set('X-Total-Count', String(count));
        res.status(200).end();
        break;
      }

      case 'POST': {
        const rawBody = Array.isArray(req.body) ? req.body : [req.body];
        if (rawBody.length === 0) return res.status(400).json({ message: 'No data provided' });

        const rows = rawBody.map((r) => sanitizePgRow(table, r));
        if (rows.length === 1) {
          const row = rows[0];
          const keys = Object.keys(row);
          if (keys.length === 0) return res.status(400).json({ message: 'Empty payload' });
          const cols = keys.map((k) => sanitizeColumnName(k)).join(', ');
          const placeholders = keys.map((k, i) => (JSONB_COLS.has(k) ? `$${i + 1}::jsonb` : `$${i + 1}`)).join(', ');
          const values = keys.map((k) => row[k]);

          const sql = `INSERT INTO public."${table}" (${cols}) VALUES (${placeholders}) RETURNING *`;
          const result = await query(sql, values);
          res.status(201).json(result.rows.map(normalizeRowImages));
        } else {
          const keys = Object.keys(rows[0]);
          const cols = keys.map((k) => sanitizeColumnName(k)).join(', ');
          const allValues = [];
          const allPlaceholders = [];
          let paramIndex = 1;

          for (const row of rows) {
            const rowPlaceholders = keys
              .map((k) => (JSONB_COLS.has(k) ? `$${paramIndex++}::jsonb` : `$${paramIndex++}`))
              .join(', ');
            allPlaceholders.push(`(${rowPlaceholders})`);
            for (const k of keys) {
              allValues.push(row[k] !== undefined ? row[k] : null);
            }
          }

          const sql = `INSERT INTO public."${table}" (${cols}) VALUES ${allPlaceholders.join(', ')} RETURNING *`;
          const result = await query(sql, allValues);
          res.status(201).json(result.rows.map(normalizeRowImages));
        }
        break;
      }

      case 'PATCH': {
        const cleanBody = sanitizePgRow(table, req.body);
        const setEntries = Object.entries(cleanBody);
        if (setEntries.length === 0) {
          return res.status(400).json({ message: 'PATCH requires fields to update' });
        }

        const setParams = [];
        const setClauses = setEntries.map(([k, v], i) => {
          setParams.push(v);
          const col = sanitizeColumnName(k);
          return JSONB_COLS.has(k) ? `${col} = $${i + 1}::jsonb` : `${col} = $${i + 1}`;
        });

        const { where, params: whereParams } = parseFilters(effectiveQuery, setParams.length + 1);
        if (where.length === 0) {
          return res.status(400).json({ message: 'PATCH requires filter', code: 'PGRST116' });
        }

        const prefer = req.headers['prefer'] || '';
        const returning = prefer.includes('return=representation') ? ' RETURNING *' : '';
        const sql = `UPDATE public."${table}" SET ${setClauses.join(', ')} WHERE ${where.join(' AND ')}${returning}`;
        const result = await query(sql, [...setParams, ...whereParams]);
        res.json(returning ? result.rows.map(normalizeRowImages) : []);
        break;
      }

      case 'DELETE': {
        const { where, params } = parseFilters(effectiveQuery);
        if (where.length === 0) {
          return res.status(400).json({ message: 'DELETE requires filter', code: 'PGRST116' });
        }

        const prefer = req.headers['prefer'] || '';
        const returning = prefer.includes('return=representation') ? ' RETURNING *' : '';
        const sql = `DELETE FROM public."${table}" WHERE ${where.join(' AND ')}${returning}`;
        const result = await query(sql, params);
        res.json(returning ? result.rows : []);
        break;
      }

      default:
        res.status(405).json({ message: 'Method not allowed' });
    }
  } catch (e) {
    console.error(`[${req.method} ${req.originalUrl}]`, e.message);
    if (e.code === 'ECONNREFUSED' || e.code === '28P01' || /timeout|connect|terminated/i.test(e.message || '')) {
      dbAvailable = false;
      const localResult = handleLocalRest(table, req.method, effectiveQuery, req.body);
      if (localResult.error) return res.status(localResult.status).json(localResult.error);
      if (req.method === 'HEAD') {
        const count = localResult.count || 0;
        res.set('Content-Range', `0-${Math.max(0, count - 1)}/${count}`);
        res.set('X-Total-Count', String(count));
        return res.status(200).end();
      }
      return res.status(localResult.status).json(localResult.rows);
    }
    if (e.code === '23505') {
      return res.status(409).json({ message: e.detail || e.message, code: '23505' });
    }
    res.status(500).json({ message: e.message, code: e.code });
  }
});

// ============================================================================
// POSTGRESQL NATIVE STORAGE BUCKETS & OBJECTS (/storage/v1/*)
// Stores binary image data directly inside PostgreSQL public.storage_objects
// ============================================================================

app.get('/storage/v1/buckets', async (req, res) => {
  try {
    if (dbAvailable) {
      const result = await query(`
        SELECT b.id, b.name, b.public, b.file_size_limit, b.allowed_mime_types, b.created_at,
               COUNT(o.id)::int AS object_count,
               COALESCE(SUM(o.size_bytes), 0)::bigint AS total_bytes
        FROM public.storage_buckets b
        LEFT JOIN public.storage_objects o ON o.bucket_id = b.id
        GROUP BY b.id
        ORDER BY b.id
      `);
      return res.json(result.rows);
    }
    const store = ensureStoreLoaded();
    const buckets = Array.isArray(store.storage_buckets) && store.storage_buckets.length > 0
      ? store.storage_buckets
      : DEFAULT_BUCKETS;
    const objects = Array.isArray(store.storage_objects) ? store.storage_objects : [];
    const enriched = buckets.map((b) => {
      const bObjs = objects.filter((o) => o.bucket_id === b.id);
      return {
        ...b,
        object_count: bObjs.length,
        total_bytes: bObjs.reduce((s, o) => s + Number(o.size_bytes || 0), 0),
      };
    });
    return res.json(enriched);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.post('/storage/v1/buckets', async (req, res) => {
  try {
    const { id, name, public: isPublic = true, file_size_limit = 10485760 } = req.body || {};
    const bucketId = String(id || name || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!bucketId) return res.status(400).json({ message: 'Bucket id/name is required' });

    if (dbAvailable) {
      const result = await query(
        `INSERT INTO public.storage_buckets (id, name, public, file_size_limit)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit
         RETURNING *`,
        [bucketId, bucketId, Boolean(isPublic), Number(file_size_limit) || 10485760]
      );
      return res.status(201).json(result.rows[0]);
    }

    const store = ensureStoreLoaded();
    if (!Array.isArray(store.storage_buckets)) store.storage_buckets = DEFAULT_BUCKETS.map((b) => ({ ...b }));
    let existing = store.storage_buckets.find((b) => b.id === bucketId);
    if (!existing) {
      existing = {
        id: bucketId,
        name: bucketId,
        public: Boolean(isPublic),
        file_size_limit: Number(file_size_limit) || 10485760,
        created_at: new Date().toISOString(),
      };
      store.storage_buckets.push(existing);
      saveStore();
    }
    return res.status(201).json(existing);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.post('/storage/v1/upload', async (req, res) => {
  try {
    const { bucket = 'product-images', folder = 'uploads', filename, dataUrl } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ message: 'Image dataUrl is required' });
    }

    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ message: 'Invalid image data URL format' });
    }

    const mimeType = match[1];
    const base64Data = match[2];
    const extFromMime = mimeType.split('/')[1]?.replace('jpeg', 'jpg')?.replace('svg+xml', 'svg') || 'jpg';

    const safeBucket = String(bucket || 'product-images')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-') || 'product-images';

    const safeFolder = String(folder || '')
      .replace(/[^a-zA-Z0-9_/-]/g, '')
      .replace(/^\/+|\/+$/g, '')
      .slice(0, 120);

    const rawName = filename
      ? String(filename).replace(/[^a-zA-Z0-9._-]/g, '_')
      : `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${extFromMime}`;
    const safeFilename = path.basename(rawName);
    const objectName = safeFolder ? `${safeFolder}/${safeFilename}` : safeFilename;

    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length > 15 * 1024 * 1024) {
      return res.status(413).json({ message: 'Image exceeds 15MB size limit' });
    }

    const publicUrl = `/storage/v1/object/public/${safeBucket}/${objectName}`;

    if (dbAvailable) {
      await query(
        `INSERT INTO public.storage_buckets (id, name, public)
         VALUES ($1, $1, true) ON CONFLICT (id) DO NOTHING`,
        [safeBucket]
      );
      await query(
        `INSERT INTO public.storage_objects (bucket_id, name, mime_type, size_bytes, content, metadata)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb)
         ON CONFLICT (bucket_id, name) DO UPDATE
           SET mime_type = EXCLUDED.mime_type,
               size_bytes = EXCLUDED.size_bytes,
               content = EXCLUDED.content,
               updated_at = now()`,
        [safeBucket, objectName, mimeType, buffer.length, buffer, JSON.stringify({ originalName: safeFilename })]
      );
      return res.status(200).json({
        bucket: safeBucket,
        path: objectName,
        publicUrl,
        size: buffer.length,
        mimeType,
        storage: 'postgresql',
      });
    }

    // Local fallback when PostgreSQL is unreachable from current workstation
    const uploadsRoot = path.resolve(__dirname, '../public/lovable-uploads');
    const targetFile = path.resolve(uploadsRoot, safeBucket, objectName);
    if (!targetFile.startsWith(uploadsRoot)) {
      return res.status(400).json({ message: 'Invalid upload path' });
    }
    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    fs.writeFileSync(targetFile, buffer);

    const store = ensureStoreLoaded();
    if (!Array.isArray(store.storage_buckets)) store.storage_buckets = DEFAULT_BUCKETS.map((b) => ({ ...b }));
    if (!store.storage_buckets.some((b) => b.id === safeBucket)) {
      store.storage_buckets.push({
        id: safeBucket,
        name: safeBucket,
        public: true,
        file_size_limit: 10485760,
        created_at: new Date().toISOString(),
      });
    }
    if (!Array.isArray(store.storage_objects)) store.storage_objects = [];
    const existingIdx = store.storage_objects.findIndex(
      (o) => o.bucket_id === safeBucket && o.name === objectName
    );
    const metaRow = {
      id: crypto.randomUUID(),
      bucket_id: safeBucket,
      name: objectName,
      mime_type: mimeType,
      size_bytes: buffer.length,
      public_url: publicUrl,
      disk_path: `${safeBucket}/${objectName}`,
      updated_at: new Date().toISOString(),
    };
    if (existingIdx >= 0) store.storage_objects[existingIdx] = metaRow;
    else store.storage_objects.push(metaRow);
    saveStore();

    return res.status(200).json({
      bucket: safeBucket,
      path: objectName,
      publicUrl,
      size: buffer.length,
      mimeType,
      storage: 'local_fallback',
    });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ message: err.message || 'Image upload failed' });
  }
});

// Serve stored images directly from PostgreSQL public.storage_objects (or local disk cache)
app.use('/storage/v1/object/public', async (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  try {
    const rel = safeDecode(req.path || '').replace(/^\/+/, '');
    const slashIdx = rel.indexOf('/');
    if (slashIdx === -1) return res.status(404).json({ message: 'Object not found' });
    const bucketId = rel.slice(0, slashIdx);
    const objectName = rel.slice(slashIdx + 1);

    if (dbAvailable) {
      const result = await query(
        `SELECT mime_type, size_bytes, content, updated_at
         FROM public.storage_objects
         WHERE bucket_id = $1 AND name = $2
         LIMIT 1`,
        [bucketId, objectName]
      );
      if (result.rows.length > 0) {
        const obj = result.rows[0];
        res.set('Content-Type', obj.mime_type || 'application/octet-stream');
        res.set('Content-Length', String(obj.content.length));
        res.set('Cache-Control', 'public, max-age=31536000, immutable');
        if (req.method === 'HEAD') return res.status(200).end();
        return res.status(200).send(obj.content);
      }
    }

    // Fallback to disk copy if present
    const uploadsRoot = path.resolve(__dirname, '../public/lovable-uploads');
    const candidates = [
      path.resolve(uploadsRoot, bucketId, objectName),
      path.resolve(uploadsRoot, objectName),
    ];
    for (const candidate of candidates) {
      if (candidate.startsWith(uploadsRoot) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return res.sendFile(candidate);
      }
    }
    return res.status(404).json({ message: 'Stored object not found' });
  } catch (err) {
    console.error('Storage serve error:', err.message);
    return res.status(500).json({ message: err.message });
  }
});

app.delete(/^\/storage\/v1\/object\/([^/]+)\/(.+)$/, async (req, res) => {
  try {
    const bucketId = safeDecode(req.params[0]);
    const objectName = safeDecode(req.params[1]);
    if (dbAvailable) {
      await query(
        `DELETE FROM public.storage_objects WHERE bucket_id = $1 AND name = $2`,
        [bucketId, objectName]
      );
    }
    const uploadsRoot = path.resolve(__dirname, '../public/lovable-uploads');
    const diskPath = path.resolve(uploadsRoot, bucketId, objectName);
    if (diskPath.startsWith(uploadsRoot) && fs.existsSync(diskPath)) {
      fs.unlinkSync(diskPath);
    }
    const store = ensureStoreLoaded();
    if (Array.isArray(store.storage_objects)) {
      store.storage_objects = store.storage_objects.filter(
        (o) => !(o.bucket_id === bucketId && o.name === objectName)
      );
      saveStore();
    }
    return res.json({ deleted: true, bucket: bucketId, path: objectName });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// ============================================================================
// HEALTH & DIRECT POSTGRESQL STATUS ENDPOINTS
// ============================================================================

app.get('/', (req, res, next) => {
  const builtIndex = path.resolve(__dirname, '../dist/index.html');
  if (fs.existsSync(builtIndex)) return next();
  return res.json({ ok: true, engine: dbAvailable ? 'postgresql' : 'local_fallback', database: dbName });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    engine: dbAvailable ? 'postgresql' : 'local_fallback',
    database: dbName,
    host: activeDbHost,
    port: dbPort,
    lastDbError: dbAvailable ? null : lastDbError,
  });
});

app.get('/api/db-status', async (req, res) => {
  try {
    if (dbAvailable) {
      const tables = await query(`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        ORDER BY table_name
      `);
      const buckets = await query('SELECT id, name, public FROM public.storage_buckets ORDER BY id');
      return res.json({
        status: 'connected',
        engine: 'postgresql',
        database: dbName,
        host: activeDbHost,
        port: dbPort,
        tableCount: tables.rows.length,
        tables: tables.rows.map((r) => r.table_name),
        buckets: buckets.rows,
      });
    }
    const store = ensureStoreLoaded();
    return res.json({
      status: 'fallback',
      engine: 'local_fallback',
      database: dbName,
      configuredHosts: uniqueDbHosts,
      port: dbPort,
      lastDbError,
      buckets: Array.isArray(store.storage_buckets) ? store.storage_buckets : DEFAULT_BUCKETS,
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
});

// ============================================================================
// ADMIN AUTHENTICATION (Direct PostgreSQL public.admin_users + bcrypt)
// ============================================================================

app.post('/auth/v1/token', async (req, res) => {
  const grantType = req.query.grant_type;
  if (grantType !== 'password') {
    return res.status(400).json({ message: 'Unsupported grant type' });
  }
  const { email, password } = req.body || {};
  const loginId = String(email || '').trim().toLowerCase();
  const rawPass = String(password || '');
  if (!loginId || !rawPass) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  try {
    let user = null;
    if (dbAvailable) {
      const result = await query(
        'SELECT id, username, email, password_hash FROM public.admin_users WHERE LOWER(username) = $1 OR LOWER(email) = $1 LIMIT 1',
        [loginId]
      );
      user = result.rows[0] || null;
    } else {
      const store = ensureStoreLoaded();
      const admins = Array.isArray(store.admin_users) ? store.admin_users : [];
      user = admins.find(
        (u) =>
          String(u.username || '').toLowerCase() === loginId ||
          String(u.email || '').toLowerCase() === loginId
      ) || null;
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    let valid = false;
    if (user.password_hash && /^\$2[aby]\$/.test(user.password_hash)) {
      valid = await bcrypt.compare(rawPass, user.password_hash);
    } else {
      valid = rawPass === user.password_hash;
    }

    if (!valid) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    return res.json({
      access_token: `pg-admin-${user.id}`,
      token_type: 'bearer',
      user: { id: user.id, email: user.email, username: user.username },
    });
  } catch (e) {
    console.error('Auth error:', e.message);
    return res.status(500).json({ message: e.message });
  }
});

app.get('/auth/v1/user', async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Not authenticated' });
  return res.json({ data: { user: { id: 'admin-id', email: 'admin@lakshmigoldpalace.com' } } });
});

// ============================================================================
// UTILITY ENDPOINTS (Product Image Generation & Chat Helper)
// ============================================================================

const CATEGORY_SAMPLE_IMAGES = {
  saree_products: [
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80',
  ],
  silver_products: [
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=800&q=80',
  ],
  fashion_products: [
    'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
  ],
  products: [
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1611591475140-7e3f89831d45?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
  ],
};

app.post('/functions/v1/generate-product-images', async (req, res) => {
  const { product, table = 'products' } = req.body || {};
  if (!product || !product.id) {
    return res.status(400).json({ error: 'Product data required' });
  }
  try {
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    let imageUrls = [];
    const prompt = `Professional luxury product photograph: ${product.name}. ${product.description || ''}. Studio lighting, clean background, high resolution.`;

    if (OPENAI_API_KEY) {
      const aiRes = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ model: 'dall-e-3', prompt, n: 1, size: '1024x1024' }),
      });
      if (aiRes.ok) {
        const data = await aiRes.json();
        const url = data.data?.[0]?.url;
        if (url) imageUrls.push(url);
      }
    }

    if (imageUrls.length === 0) {
      const catalog = CATEGORY_SAMPLE_IMAGES[table] || CATEGORY_SAMPLE_IMAGES.products;
      const hash = (product.name || 'a').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      imageUrls = [catalog[hash % catalog.length], catalog[(hash + 1) % catalog.length]];
    }

    const mainImg = imageUrls[0];
    const galleryImgs = imageUrls.slice(1);
    if (TABLES.includes(table) && dbAvailable) {
      await query(
        `UPDATE public."${table}" SET main_image = $1, gallery_images = $2 WHERE id = $3`,
        [mainImg, galleryImgs, product.id]
      );
    } else if (TABLES.includes(table)) {
      handleLocalRest(table, 'PATCH', { id: `eq.${product.id}` }, { main_image: mainImg, gallery_images: galleryImgs });
    }
    return res.json({ success: true, mainImage: mainImg, galleryImages: galleryImgs });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

app.post('/functions/v1/generate-jewelry-image', async (req, res) => {
  const { prompt } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'Prompt is required' });
  try {
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    if (OPENAI_API_KEY) {
      const aiRes = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ model: 'dall-e-3', prompt, n: 1, size: '1024x1024' }),
      });
      if (aiRes.ok) {
        const data = await aiRes.json();
        const imageUrl = data.data?.[0]?.url;
        if (imageUrl) return res.json({ imageUrl });
      }
    }
    const sample = CATEGORY_SAMPLE_IMAGES.products;
    return res.json({ imageUrl: sample[Math.floor(Math.random() * sample.length)] });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

app.post('/functions/v1/chat-gpt', async (req, res) => {
  const { prompt, context = '' } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'Prompt is required' });
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_API_KEY) {
    return res.json({
      response: 'Welcome to Lakshmi R Gold Palace! How may I assist you today with our exquisite jewellery, sarees, fashion collections, store locations, or gold savings schemes?',
    });
  }
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: `You are an AI assistant for Lakshmi R Gold Palace LLP, a premium jewelry and fashion store. ${context}` },
          { role: 'user', content: prompt },
        ],
      }),
    });
    const data = await response.json();
    return res.json({ response: data.choices?.[0]?.message?.content || 'Thank you for reaching out!' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// SERVE BUILT PRODUCTION FRONTEND (dist/) WHEN RUNNING `npm start`
// ============================================================================

const distDir = path.resolve(__dirname, '../dist');
const distIndexHtml = path.join(distDir, 'index.html');
if (fs.existsSync(distIndexHtml)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (
      req.method === 'GET' &&
      !req.path.startsWith('/rest/v1') &&
      !req.path.startsWith('/auth/v1') &&
      !req.path.startsWith('/functions/v1') &&
      !req.path.startsWith('/storage/v1') &&
      !req.path.startsWith('/api/') &&
      !req.path.startsWith('/lovable-uploads')
    ) {
      return res.sendFile(distIndexHtml);
    }
    return next();
  });
}

const PORT = Number(process.env.PORT);
if (!Number.isInteger(PORT) || PORT <= 0) {
  console.error('ERROR: PORT must be defined as a valid port number in .env (e.g. PORT=3001).');
  process.exit(1);
}
const HOST = (process.env.API_HOST || '0.0.0.0').trim();

app.listen(PORT, HOST, () => {
  console.log(`Lakshmi R Gold Palace Server & PostgreSQL API running on http://${HOST}:${PORT}`);
  if (fs.existsSync(distIndexHtml)) {
    console.log(`Serving production frontend from ${distDir}`);
  }
  console.log(`Configured PostgreSQL: ${dbName} @ ${uniqueDbHosts.join(' -> ')}:${dbPort} (user: ${dbUser})`);
});
