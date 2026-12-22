import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMG_DIR = path.join(__dirname, 'public', 'lovable-uploads');

const supabaseHeaders = {
  'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhqcnpvd21hZmRvdndyYXVqdXJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyNjk4NzMsImV4cCI6MjA4Nzg0NTg3M30.3pkEXibMDDuEtmeWy3aPLzX3Q50xbAUwf_fIld_znj8',
  'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhqcnpvd21hZmRvdndyYXVqdXJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyNjk4NzMsImV4cCI6MjA4Nzg0NTg3M30.3pkEXibMDDuEtmeWy3aPLzX3Q50xbAUwf_fIld_znj8'
};

const apiHeaders = {
  'Content-Type': 'application/json',
  'apikey': 'anon-key',
  'Accept': 'application/json',
  'Prefer': 'return=representation'
};

// Column name mapping: Supabase column -> PostgreSQL column
// If a Supabase column doesn't exist in PostgreSQL, map it or drop it
const COLUMN_MAP = {
  jewelry_schemes: {
    'name': null, // Drop - PostgreSQL uses 'title' instead
  },
  price_settings: {
    'gold_price_24k': null,
    'gold_price_22k': null,
    'gold_price_18k': null,
    'silver_price': null,
    'updated_at': null,
    'is_active': null,
  },
  store_locations: {
    'map_url': null,
    'image': null,
  },
  saree_products: {
    'features': null, // PostgreSQL doesn't have this column
  },
  categories: {
    'price': null,
  },
  silver_categories: {
    'price': null,
  }
};

// Default email for store locations (required in PostgreSQL)
const DEFAULT_EMAIL = 'info@lakshmirg.com';

function httpGet(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const req = client.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return httpGet(res.headers.location).then(resolve).catch(reject);
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    });
    req.on('error', reject);
    req.setTimeout(15000, () => { req.destroy(); reject(new Error('timeout')); });
  });
}

function downloadFile(url, filepath) {
  if (fs.existsSync(filepath)) return Promise.resolve(true);
  return httpGet(url).then(data => {
    fs.writeFileSync(filepath, data);
    console.log(`  DL: ${path.basename(filepath)} (${(data.length/1024).toFixed(1)}KB)`);
    return true;
  }).catch(e => {
    console.log(`  FAIL: ${path.basename(filepath)} - ${e.message}`);
    return false;
  });
}

function supabaseGet(p) {
  return new Promise((resolve, reject) => {
    https.get({
      hostname: 'hjrzowmafdovwraujurj.supabase.co',
      path: p,
      headers: supabaseHeaders
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch(e) { resolve(data); } });
    }).on('error', reject);
  });
}

function apiPost(route, body) {
  return new Promise((resolve, reject) => {
    const bodyStr = JSON.stringify(body);
    const req = http.request({
      hostname: 'localhost', port: 3001, path: route, method: 'POST',
      headers: { ...apiHeaders, 'Content-Length': Buffer.byteLength(bodyStr) }
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
        catch(e) { resolve({ status: res.statusCode, data }); }
      });
    });
    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

function apiDelete(route) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost', port: 3001, path: route, method: 'DELETE',
      headers: apiHeaders
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    });
    req.on('error', reject);
    req.end();
  });
}

function transformImageUrl(url) {
  if (!url) return url;
  const match = url.match(/product-images\/(products|silver-products)\/(.+)$/);
  if (match) return `/lovable-uploads/${match[1]}/${match[2]}`;
  const storeMatch = url.match(/store-images\/(.+)$/);
  if (storeMatch) return `/lovable-uploads/store/${storeMatch[1]}`;
  if (url.includes('unsplash.com')) return url;
  if (url.includes('pinterest') || url.includes('pinimg.com') || url.includes('/__l5e/') || url.includes('lovable-uploads')) {
    return 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop';
  }
  return url;
}

function transformRecord(table, record) {
  const transformed = { ...record };
  delete transformed.created_at;
  delete transformed.updated_at;

  // Apply column mapping (rename/drop columns)
  const colMap = COLUMN_MAP[table] || {};
  for (const [sbCol, pgCol] of Object.entries(colMap)) {
    if (pgCol === null) {
      delete transformed[sbCol];
    } else if (pgCol) {
      transformed[pgCol] = transformed[sbCol];
      delete transformed[sbCol];
    }
  }

  // Transform image URLs
  if (transformed.image_url) transformed.image_url = transformImageUrl(transformed.image_url);
  if (transformed.main_image) transformed.main_image = transformImageUrl(transformed.main_image);
  if (transformed.image) transformed.image_url = transformImageUrl(transformed.image);

  if (transformed.gallery_images?.length) {
    transformed.gallery_images = transformed.gallery_images
      .filter(u => u && !u.includes('pinterest') && !u.includes('pinimg.com') && !u.includes('/__l5e/'))
      .map(u => transformImageUrl(u));
    if (transformed.gallery_images.length === 0) delete transformed.gallery_images;
  }

  // Fix store_locations: ensure email is not null
  if (table === 'store_locations' && !transformed.email) {
    transformed.email = DEFAULT_EMAIL;
  }

  // Remove null/empty values (but keep id)
  const clean = {};
  for (const [k, v] of Object.entries(transformed)) {
    if (v !== null && v !== undefined && v !== '' && k !== 'id') clean[k] = v;
  }
  clean.id = transformed.id;

  return clean;
}

async function clearTable(table) {
  try {
    await apiDelete(`/rest/v1/${table}?id=neq.00000000-0000-0000-0000-000000000000`);
  } catch (e) {
    // Ignore FK constraint errors on clear
  }
}

async function importTableData(table, skipIds = new Set()) {
  console.log(`\n=== Importing ${table} ===`);

  const data = await supabaseGet(`/rest/v1/${table}?select=*`);
  console.log(`  Supabase: ${data.length} rows`);

  let imported = 0;
  for (const record of data) {
    if (skipIds.has(record.id)) continue;

    const clean = transformRecord(table, record);
    if (Object.keys(clean).length <= 1) continue;

    const result = await apiPost(`/rest/v1/${table}`, [clean]);
    if (result.status === 201) {
      imported++;
    } else {
      // Silently skip duplicate key errors
      const err = typeof result.data === 'string' ? result.data : JSON.stringify(result.data);
      if (!err.includes('duplicate key') && !err.includes('unique constraint')) {
        console.log(`  ERROR: ${err.substring(0, 120)}`);
      }
    }
  }
  console.log(`  Imported: ${imported}`);
  return imported;
}

async function importProductsWithCategoryMap(catIdMap) {
  console.log('\n=== Importing products ===');

  const products = await supabaseGet('/rest/v1/products?select=*');
  console.log(`  Supabase: ${products.length} products`);

  let imported = 0;
  for (const p of products) {
    // Build slug-to-id map for this product's categories
    const record = { ...p };

    // Map category IDs using slugs
    for (const fk of ['category_id', 'subcategory_id', 'sub_subcategory_id']) {
      if (record[fk]) {
        const sbCat = await supabaseGet(`/rest/v1/categories?id=eq.${record[fk]}&select=slug`);
        if (sbCat.length > 0 && catIdMap[sbCat[0].slug]) {
          record[fk] = catIdMap[sbCat[0].slug];
        } else {
          delete record[fk];
        }
      }
    }

    const clean = transformRecord('products', record);
    if (Object.keys(clean).length <= 1) continue;

    const result = await apiPost('/rest/v1/products', [clean]);
    if (result.status === 201) {
      imported++;
    }
  }
  console.log(`  Imported: ${imported}`);
}

async function downloadAllImages() {
  console.log('=== Downloading images ===');

  const products = await supabaseGet('/rest/v1/products?select=main_image,gallery_images');
  const productImgs = new Set();
  for (const p of products) {
    if (p.main_image?.includes('supabase.co/storage')) productImgs.add(p.main_image);
    if (p.gallery_images?.length) {
      for (const u of p.gallery_images) {
        if (u?.includes('supabase.co/storage')) productImgs.add(u);
      }
    }
  }
  fs.mkdirSync(path.join(IMG_DIR, 'products'), { recursive: true });
  for (const url of productImgs) {
    const m = url.match(/product-images\/products\/(.+)$/);
    if (m) await downloadFile(url, path.join(IMG_DIR, 'products', m[1]));
  }
  console.log(`  Downloaded ${productImgs.size} product images`);

  const silver = await supabaseGet('/rest/v1/silver_products?select=main_image,gallery_images');
  const silverImgs = new Set();
  for (const p of silver) {
    if (p.main_image?.includes('supabase.co/storage')) silverImgs.add(p.main_image);
    if (p.gallery_images?.length) {
      for (const u of p.gallery_images) {
        if (u?.includes('supabase.co/storage')) silverImgs.add(u);
      }
    }
  }
  fs.mkdirSync(path.join(IMG_DIR, 'silver-products'), { recursive: true });
  for (const url of silverImgs) {
    const m = url.match(/product-images\/silver-products\/(.+)$/);
    if (m) await downloadFile(url, path.join(IMG_DIR, 'silver-products', m[1]));
  }
  console.log(`  Downloaded ${silverImgs.size} silver images`);

  const stores = await supabaseGet('/rest/v1/store_locations?select=image_url');
  fs.mkdirSync(path.join(IMG_DIR, 'store'), { recursive: true });
  for (const s of stores) {
    if (s.image_url?.includes('supabase.co/storage')) {
      const m = s.image_url.match(/store-images\/(.+)$/);
      if (m) await downloadFile(s.image_url, path.join(IMG_DIR, 'store', m[1]));
    }
  }
  console.log('  Downloaded store images');

  // Download scheme images
  const schemes = await supabaseGet('/rest/v1/jewelry_schemes?select=image_url');
  fs.mkdirSync(path.join(IMG_DIR, 'schemes'), { recursive: true });
  for (const s of schemes) {
    if (s.image_url?.includes('supabase.co/storage')) {
      const m = s.image_url.match(/product-images\/schemes\/(.+)$/);
      if (m) await downloadFile(s.image_url, path.join(IMG_DIR, 'schemes', m[1]));
    }
  }
  console.log('  Downloaded scheme images');
}

async function main() {
  console.log('=== Migrating from Lovable Supabase to PostgreSQL ===\n');

  await downloadAllImages();

  // Clear tables in dependency order (children first)
  await clearTable('enquiries');
  await clearTable('products');
  await clearTable('saree_products');
  await clearTable('silver_products');
  await clearTable('silver_categories');
  await clearTable('categories');

  // Import categories first (needed for product FK mapping)
  const catIdMap = {};
  const sbCats = await supabaseGet('/rest/v1/categories?select=id,slug');
  const pgCats = await supabaseGet('/rest/v1/categories?select=id,slug');

  // If categories are already in PostgreSQL, build map from them
  for (const c of pgCats) {
    catIdMap[c.slug] = c.id;
  }

  // Import any missing categories
  for (const cat of sbCats) {
    if (!catIdMap[cat.slug]) {
      const clean = transformRecord('categories', cat);
      if (Object.keys(clean).length > 1) {
        const result = await apiPost('/rest/v1/categories', [clean]);
        if (result.status === 201) {
          catIdMap[cat.slug] = result.data[0]?.id || result.data?.id;
        }
      }
    }
  }

  // Refresh map
  const allPgCats = await supabaseGet('/rest/v1/categories?select=id,slug');
  for (const c of allPgCats) {
    catIdMap[c.slug] = c.id;
  }
  console.log(`Categories: ${Object.keys(catIdMap).length} in PostgreSQL`);

  // Import products
  await importProductsWithCategoryMap(catIdMap);

  // Import remaining tables
  await importTableData('saree_categories');
  await importTableData('saree_products');
  await importTableData('jewelry_schemes');
  await importTableData('store_locations');
  await importTableData('price_settings');
  await importTableData('banners');
  await importTableData('enquiries');

  console.log('\n=== Migration complete! ===');
}

main().catch(e => console.error('Error:', e));
