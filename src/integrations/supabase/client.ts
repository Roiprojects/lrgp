// Direct PostgreSQL client via REST API server with resilient local database fallback
// Seamlessly serves all 235 real products, 42 silver products, 24 sarees, and categories
// when deployed on Vercel or when local Express server is offline.

import { DB_TABLE_MAP } from "@/data/databaseRecords";
import { FASHION_MAIN_COLLECTIONS, INITIAL_FASHION_PRODUCTS, INITIAL_FASHION_SUBCATEGORIES, DEFAULT_FASHION_BANNERS } from "@/data/fashionData";
import {
  INITIAL_FASHION_AGE_GROUPS,
  INITIAL_FASHION_SIZES,
  INITIAL_FASHION_COLORS,
  INITIAL_FASHION_FABRICS,
} from "@/data/fashionAttributesSeed";

if (!DB_TABLE_MAP['fashion_categories'] || DB_TABLE_MAP['fashion_categories'].length === 0) {
  DB_TABLE_MAP['fashion_categories'] = FASHION_MAIN_COLLECTIONS.map((c, idx) => ({
    ...c,
    subcategories: Array.isArray(c.subcategories) ? c.subcategories.join(", ") : "",
    is_active: c.is_active ?? true,
    show_on_homepage: c.show_on_homepage ?? true,
    is_featured: c.is_featured ?? idx < 5,
    sort_order: c.sort_order ?? idx + 1,
  }));
}
if (!DB_TABLE_MAP['fashion_subcategories'] || DB_TABLE_MAP['fashion_subcategories'].length === 0) {
  DB_TABLE_MAP['fashion_subcategories'] = [...INITIAL_FASHION_SUBCATEGORIES];
}
if (!DB_TABLE_MAP['fashion_products'] || DB_TABLE_MAP['fashion_products'].length === 0) {
  DB_TABLE_MAP['fashion_products'] = INITIAL_FASHION_PRODUCTS.map((p, idx) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    description: p.description,
    category_id: `cat-${p.category}`,
    category: p.category,
    subcategory: p.subcategory,
    gender: p.gender,
    age_group: p.ageGroup || '',
    size: Array.isArray(p.sizes) ? p.sizes.join(', ') : '',
    price: p.price,
    offer_price: p.discountPrice || p.price,
    discount: p.discountPrice ? p.price - p.discountPrice : 0,
    main_image: p.mainImage,
    gallery_images: p.galleryImages || [],
    is_featured: p.isFeatured,
    is_active: true,
    availability: p.availability,
    fabric: p.fabric || '',
    color: p.color || '',
    sort_order: idx + 1,
  }));
}
if (!DB_TABLE_MAP['fashion_age_groups'] || DB_TABLE_MAP['fashion_age_groups'].length === 0) {
  DB_TABLE_MAP['fashion_age_groups'] = INITIAL_FASHION_AGE_GROUPS.map((item) => ({ ...item }));
}
if (!DB_TABLE_MAP['fashion_sizes'] || DB_TABLE_MAP['fashion_sizes'].length === 0) {
  DB_TABLE_MAP['fashion_sizes'] = INITIAL_FASHION_SIZES.map((item) => ({ ...item }));
}
if (!DB_TABLE_MAP['fashion_colors'] || DB_TABLE_MAP['fashion_colors'].length === 0) {
  DB_TABLE_MAP['fashion_colors'] = INITIAL_FASHION_COLORS.map((item) => ({ ...item }));
}
if (!DB_TABLE_MAP['fashion_fabrics'] || DB_TABLE_MAP['fashion_fabrics'].length === 0) {
  DB_TABLE_MAP['fashion_fabrics'] = INITIAL_FASHION_FABRICS.map((item) => ({ ...item }));
}
if (!DB_TABLE_MAP['fashion_banners'] || DB_TABLE_MAP['fashion_banners'].length === 0) {
  DB_TABLE_MAP['fashion_banners'] = DEFAULT_FASHION_BANNERS.map((b, idx) => ({
    id: `fb-${b.section || idx + 1}`,
    name: b.title,
    page_slug: b.section || b.pageSlug,
    title: b.title,
    subtitle: b.subtitle,
    image_desktop: b.imageUrl || b.imageDesktop,
    image_mobile: b.imageMobile || b.imageUrl || b.imageDesktop,
    cta_text: b.ctaText || 'EXPLORE COLLECTION',
    cta_link: b.linkUrl || b.ctaLink || '/fashion',
    is_active: true,
    sort_order: idx + 1,
  }));
}
if (!DB_TABLE_MAP['fashion_collections'] || DB_TABLE_MAP['fashion_collections'].length === 0) {
  DB_TABLE_MAP['fashion_collections'] = FASHION_MAIN_COLLECTIONS.map((sec, idx) => ({
    id: `col-${idx + 1}`,
    name: sec.name,
    slug: sec.slug,
    description: sec.description,
    banner_url: sec.banner_url,
    is_active: true,
    sort_order: idx + 1,
  }));
}

export const DB_UPDATED_EVENT = 'lrgp-db-updated';

let dbBroadcastChannel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
  try {
    dbBroadcastChannel = new BroadcastChannel('lrgp-db-sync');
    dbBroadcastChannel.onmessage = (event) => {
      const table = event?.data?.table || '*';
      window.dispatchEvent(new CustomEvent(DB_UPDATED_EVENT, { detail: { table, fromRemoteTab: true } }));
    };
  } catch {
    dbBroadcastChannel = null;
  }
}

export function notifyDatabaseUpdated(table: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DB_UPDATED_EVENT, { detail: { table } }));
    try {
      dbBroadcastChannel?.postMessage({ table, ts: Date.now() });
    } catch {
      // Ignore BroadcastChannel errors
    }
  }
}

export function onDatabaseUpdated(tables: string[] | '*', callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const tableSet = tables === '*' ? null : new Set(tables);
  const handler = (e: Event) => {
    const table = (e as CustomEvent)?.detail?.table;
    if (!tableSet || !table || table === '*' || tableSet.has(table)) {
      callback();
    }
  };
  const storageHandler = (e: StorageEvent) => {
    if (!e.key || !e.key.startsWith('lrgp_fallback_table_')) return;
    const changedTable = e.key.replace('lrgp_fallback_table_', '');
    if (!tableSet || tableSet.has(changedTable)) {
      callback();
    }
  };
  window.addEventListener(DB_UPDATED_EVENT, handler);
  window.addEventListener('storage', storageHandler);
  return () => {
    window.removeEventListener(DB_UPDATED_EVENT, handler);
    window.removeEventListener('storage', storageHandler);
  };
}

const API_BASE = ((import.meta as any).env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const SUPABASE_URL = API_BASE || (typeof window !== 'undefined' ? window.location.origin : '');
export const SUPABASE_PUBLISHABLE_KEY = 'anon-key';

export function normalizeRecordImages<T = any>(record: T): T {
  if (!record || typeof record !== 'object') return record;
  const clone: any = Array.isArray(record) ? [...record] : { ...record };

  if (Array.isArray(clone)) {
    return clone.map(normalizeRecordImages) as any;
  }

  // Handle nested categories object if present
  if (clone.categories && typeof clone.categories === 'object') {
    clone.categories = normalizeRecordImages(clone.categories);
  }

  for (const key of ['main_image', 'image_url', 'image', 'banner_url', 'icon_url']) {
    if (typeof clone[key] === 'string') {
      const val = clone[key];
      // Preserve PostgreSQL storage URLs, local uploads, and inline data URLs untouched
      if (val.startsWith('data:') || val.startsWith('/lovable-uploads/') || val.startsWith('/storage/v1/object/public/')) {
        continue;
      }
      if (val.includes('product-images/products/')) {
        const match = val.match(/product-images\/products\/([^/?#]+)/);
        if (match) clone[key] = `/lovable-uploads/products/${match[1]}`;
      } else if (val.includes('product-images/silver-products/')) {
        const match = val.match(/product-images\/silver-products\/([^/?#]+)/);
        if (match) clone[key] = `/lovable-uploads/silver-products/${match[1]}`;
      } else if (val.includes('product-images/categories/') || val.includes('1772860806430_grzb29m.jpg')) {
        clone[key] = `/lovable-uploads/categories/category-haara.jpg`;
      } else if (val.includes('product-images/schemes/')) {
        const match = val.match(/product-images\/schemes\/([^/?#]+)/);
        if (match) clone[key] = `/lovable-uploads/schemes/${match[1]}`;
      } else if (val.includes('product-images/stores/') || val.includes('/__l5e/')) {
        if (val.includes('malleshwaram')) clone[key] = `/lovable-uploads/store/store-malleshwaram.jpg`;
        else if (val.includes('dharwad')) clone[key] = `/lovable-uploads/store/store-dharwad.png`;
        else if (val.includes('hubli') || val.includes('1773312129574')) clone[key] = `/lovable-uploads/store/store-hubli.jpg`;
        else if (val.includes('ramnagar') || val.includes('1774965072360')) clone[key] = `/lovable-uploads/store/store-ramnagar.jpg`;
        else clone[key] = `/lovable-uploads/store/store-malleshwaram.jpg`;
      } else if (val.includes('saree-categories/')) {
        clone[key] = `/lovable-uploads/sarees/saree-banarasi.jpg`;
      } else if (val.includes('ai-generated/')) {
        clone[key] = `/lovable-uploads/products/1773725761476_ldub308.jpeg`;
      }
    }
  }

  // Handle store locations specifically if image is empty or invalid
  if (clone.city || clone.pincode) {
    const nameLower = (clone.name || "").toLowerCase();
    if (!clone.image_url || clone.image_url.includes('supabase') || clone.image_url.includes('__l5e')) {
      if (nameLower.includes('malleshwaram') || (clone.city || '').toLowerCase().includes('bangalore')) {
        clone.image_url = `/lovable-uploads/store/store-malleshwaram.jpg`;
      } else if (nameLower.includes('hubli')) {
        clone.image_url = `/lovable-uploads/store/store-hubli.jpg`;
      } else if (nameLower.includes('dharwad')) {
        clone.image_url = `/lovable-uploads/store/store-dharwad.png`;
      } else if (nameLower.includes('ramnagar')) {
        clone.image_url = `/lovable-uploads/store/store-ramnagar.jpg`;
      }
    }
  }

  if (Array.isArray(clone.gallery_images)) {
    clone.gallery_images = clone.gallery_images.map((img: string) => {
      if (typeof img === 'string') {
        if (img.startsWith('data:') || img.startsWith('/lovable-uploads/') || img.startsWith('/storage/v1/object/public/')) {
          return img;
        }
        if (img.includes('product-images/products/')) {
          const match = img.match(/product-images\/products\/([^/?#]+)/);
          if (match) return `/lovable-uploads/products/${match[1]}`;
        } else if (img.includes('product-images/silver-products/')) {
          const match = img.match(/product-images\/silver-products\/([^/?#]+)/);
          if (match) return `/lovable-uploads/silver-products/${match[1]}`;
        } else if (img.includes('ai-generated/') || img.includes('supabase.co')) {
          return `/lovable-uploads/products/1773725761476_ldub308.jpeg`;
        }
      }
      return img;
    });
  }

  return clone;
}

const LOCAL_STORAGE_PREFIX = 'lrgp_fallback_table_';

function getLocalTableRecords(table: string): any[] {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${table}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          DB_TABLE_MAP[table] = parsed;
          return [...parsed];
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }
  return DB_TABLE_MAP[table] ? [...DB_TABLE_MAP[table]] : [];
}

function persistLocalTableRecords(table: string, records: any[]) {
  DB_TABLE_MAP[table] = records;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(`${LOCAL_STORAGE_PREFIX}${table}`, JSON.stringify(records));
    } catch (e) {
      console.warn(`Could not persist fallback table "${table}" to localStorage:`, e);
    }
  }
}

function queryLocalFallback(table: string, filters: any[], order: string | null, limit: number | null, single: boolean, columns = '*') {
  let records: any[] = getLocalTableRecords(table);

  for (const f of filters) {
    if (f.op === 'eq') {
      records = records.filter(r => {
        const val = r[f.col];
        if (typeof f.val === 'boolean') {
          return Boolean(val) === f.val;
        }
        return String(val) === String(f.val);
      });
    } else if (f.op === 'neq') {
      records = records.filter(r => String(r[f.col]) !== String(f.val));
    } else if (f.op === 'is') {
      if (f.val === 'null' || f.val === null) {
        records = records.filter(r => r[f.col] === null || r[f.col] === undefined);
      } else if (f.val === 'not.null') {
        records = records.filter(r => r[f.col] !== null && r[f.col] !== undefined);
      }
    } else if (f.op === 'in') {
      const set = new Set(Array.isArray(f.val) ? f.val.map(String) : [String(f.val)]);
      records = records.filter(r => set.has(String(r[f.col])));
    } else if (f.op === 'ilike' || f.op === 'like') {
      const q = String(f.val).replace(/%/g, '').toLowerCase();
      records = records.filter(r => String(r[f.col] || '').toLowerCase().includes(q));
    } else if (f.op === 'gt') {
      records = records.filter(r => Number(r[f.col]) > Number(f.val));
    } else if (f.op === 'gte') {
      records = records.filter(r => Number(r[f.col]) >= Number(f.val));
    } else if (f.op === 'lt') {
      records = records.filter(r => Number(r[f.col]) < Number(f.val));
    } else if (f.op === 'lte') {
      records = records.filter(r => Number(r[f.col]) <= Number(f.val));
    } else if (f.op === 'not') {
      const innerOp = f.innerOp || 'eq';
      if (innerOp === 'is' && (f.val === null || f.val === 'null')) {
        records = records.filter(r => r[f.col] !== null && r[f.col] !== undefined && r[f.col] !== '');
      } else if (innerOp === 'eq') {
        records = records.filter(r => String(r[f.col] ?? '') !== String(f.val));
      } else if (innerOp === 'ilike' || innerOp === 'like') {
        const q = String(f.val).replace(/%/g, '').toLowerCase();
        records = records.filter(r => !String(r[f.col] || '').toLowerCase().includes(q));
      }
    } else if (f.op === 'or') {
      const parts = String(f.val || '').split(',');
      records = records.filter(r =>
        parts.some(cond => {
          const cm = cond.trim().match(/^(\w+)\.(eq|neq|ilike|like)\.(.+)$/);
          if (!cm) return false;
          const [, cCol, cOp, cVal] = cm;
          if (cOp === 'eq') return String(r[cCol] ?? '') === cVal;
          if (cOp === 'neq') return String(r[cCol] ?? '') !== cVal;
          return String(r[cCol] || '').toLowerCase().includes(cVal.replace(/%/g, '').toLowerCase());
        })
      );
    }
  }

  if (order) {
    const [col, dir] = order.split('.');
    const isDesc = dir === 'desc';
    records.sort((a, b) => {
      const valA = a[col];
      const valB = b[col];
      if (valA === valB) return 0;
      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;
      return (valA > valB ? 1 : -1) * (isDesc ? -1 : 1);
    });
  }

  if (limit && limit > 0) {
    records = records.slice(0, limit);
  }

  // Enrich relational joins in fallback mode (e.g. silver_categories(id, name, slug))
  if (columns && columns.includes('(') && records.length > 0) {
    const relations: string[] = [];
    columns.replace(/(\w+)\s*\(([^)]*)\)/g, (_, relTable) => {
      relations.push(relTable);
      return '';
    });
    if (relations.length > 0) {
      records = records.map(r => ({ ...r }));
      for (const relTable of relations) {
        const relRows = getLocalTableRecords(relTable);
        const relMap = new Map(relRows.map(item => [String(item.id), item]));
        for (const row of records) {
          let fkVal =
            row[`${relTable.replace(/s$/, '')}_id`] ||
            row[`${relTable}_id`] ||
            row.category_id ||
            row.subcategory_id;
          if (relTable === 'silver_categories') fkVal = row.silver_category_id || row.category_id;
          if (relTable === 'saree_categories') fkVal = row.saree_category_id || row.category_id;
          if (relTable === 'fashion_categories') fkVal = row.category_id || row.fashion_category_id;
          if (relTable === 'fashion_subcategories') fkVal = row.subcategory_id;
          if (relTable === 'categories') fkVal = row.category_id;
          row[relTable] = (fkVal && relMap.get(String(fkVal))) || null;
        }
      }
    }
  }

  if (single) {
    return { data: records[0] ? normalizeRecordImages(records[0]) : null, error: null, status: 200 };
  }

  return { data: records.map(normalizeRecordImages), error: null, status: 200, count: records.length };
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_PUBLISHABLE_KEY,
    ...options.headers,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const resp = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (resp.status === 204 || resp.status === 202) {
      return { data: null, error: null, status: resp.status };
    }

    if (String(options.method || 'GET').toUpperCase() === 'HEAD') {
      const count = resp.headers.get('x-total-count');
      return {
        data: null,
        error: resp.ok ? null : { message: resp.statusText },
        status: resp.status,
        count: count ? Number(count) : undefined,
      };
    }

    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      const text = await resp.text();
      return {
        data: null,
        error: { message: text && resp.status >= 400 && resp.status < 500 ? text : 'API endpoint returned non-JSON response' },
        status: resp.ok ? 503 : resp.status,
      };
    }

    const body = await resp.json();

    if (!resp.ok) {
      return { data: null, error: body, status: resp.status };
    }

    const count = resp.headers.get('X-Total-Count');
    return { data: body, error: null, status: resp.status, count: count ? parseInt(count) : undefined };
  } catch (err: any) {
    clearTimeout(timeoutId);
    return { data: null, error: { message: err?.message || 'Network request failed' }, status: 500 };
  }
}

// Build a query chain that mimics Supabase's API
function createQueryBuilder(table) {
  const chain: any = {
    _table: table,
    _columns: '*',
    _method: 'GET',
    _filters: [],
    _order: null,
    _limit: null,
    _single: false,
    _head: false,

    select(columns = '*') {
      chain._columns = columns;
      return chain;
    },

    eq(col, val) {
      chain._filters.push({ col, op: 'eq', val });
      return chain;
    },

    neq(col, val) {
      chain._filters.push({ col, op: 'neq', val });
      return chain;
    },

    gt(col, val) {
      chain._filters.push({ col, op: 'gt', val });
      return chain;
    },

    gte(col, val) {
      chain._filters.push({ col, op: 'gte', val });
      return chain;
    },

    lt(col, val) {
      chain._filters.push({ col, op: 'lt', val });
      return chain;
    },

    lte(col, val) {
      chain._filters.push({ col, op: 'lte', val });
      return chain;
    },

    like(col, val) {
      chain._filters.push({ col, op: 'like', val });
      return chain;
    },

    ilike(col, val) {
      chain._filters.push({ col, op: 'ilike', val });
      return chain;
    },

    in(col, vals) {
      chain._filters.push({ col, op: 'in', val: vals });
      return chain;
    },

    is(col, val) {
      chain._filters.push({ col, op: 'is', val });
      return chain;
    },

    not(col, op, val) {
      chain._filters.push({ col, op: 'not', innerOp: op, val });
      return chain;
    },

    order(col, opts) {
      const dir = opts?.ascending === false ? 'desc' : 'asc';
      chain._order = `${col}.${dir}`;
      return chain;
    },

    limit(n) {
      chain._limit = n;
      return chain;
    },

    or(filters) {
      chain._filters.push({ col: 'or', op: 'or', val: filters });
      return chain;
    },

    single() {
      chain._single = true;
      return chain;
    },

    maybeSingle() {
      chain._single = true;
      return chain;
    },

    async then(resolve) {
      const result = await chain.execute();
      return resolve(result);
    },

    async execute() {
      const params = new URLSearchParams();
      params.set('select', chain._columns);

      for (const f of chain._filters) {
        if (f.op === 'is') {
          params.set(f.col, `is.${f.val}`);
        } else if (f.op === 'not') {
          params.set(f.col, `not.${f.innerOp || 'eq'}.${f.val}`);
        } else if (f.op === 'in') {
          params.set(f.col, `in.(${Array.isArray(f.val) ? f.val.join(',') : f.val})`);
        } else if (f.op === 'or') {
          params.set('or', `(${f.val})`);
        } else {
          params.set(f.col, `${f.op}.${encodeURIComponent(String(f.val))}`);
        }
      }

      if (chain._order) params.set('order', chain._order);
      if (chain._limit) params.set('limit', String(chain._limit));

      if (chain._head) {
        const res = await request(`/rest/v1/${chain._table}?${params.toString()}`, {
          method: 'HEAD',
          headers: { Prefer: 'count=exact' },
        });
        if (res.error || res.status >= 400) {
          const count = getLocalTableRecords(chain._table).length;
          return { data: null, error: null, status: 200, count };
        }
        return res;
      }

      let result = await request(`/rest/v1/${chain._table}?${params.toString()}`);

      // If backend request failed or returned empty (unfiltered) for non-fashion tables, serve real fallback
      const isFashionTable = chain._table.startsWith('fashion_');
      if (
        result.error ||
        result.data === null ||
        (!isFashionTable && chain._filters.length === 0 && Array.isArray(result.data) && result.data.length === 0 && getLocalTableRecords(chain._table).length > 0)
      ) {
        result = queryLocalFallback(chain._table, chain._filters, chain._order, chain._limit, chain._single, chain._columns);
      } else {
        // Normalize any returned records to ensure local image URLs
        if (Array.isArray(result.data)) {
          result.data = result.data.map(normalizeRecordImages);
        } else if (result.data && typeof result.data === 'object') {
          result.data = normalizeRecordImages(result.data);
        }
      }

      if (chain._single && result.data && Array.isArray(result.data)) {
        return { ...result, data: result.data[0] || null };
      }
      return result;
    },
  };

  return chain;
}

function createInsertBuilder(table, data) {
  const chain: any = {
    _table: table,
    _data: data,
    _columns: '*',

    select(cols = '*') {
      chain._columns = cols;
      return chain;
    },

    async then(resolve) {
      const result = await chain.execute();
      return resolve(result);
    },

    async execute() {
      const body = Array.isArray(chain._data) ? chain._data : [chain._data];
      const headers: Record<string, string> = {
        Prefer: 'return=representation',
      };

      const result = await request(`/rest/v1/${chain._table}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      if (result.status >= 400 && result.status < 500) {
        return result;
      }

      if (result.error || !result.data) {
        // Fallback for local creation: insert into DB_TABLE_MAP and persist in localStorage
        const current = getLocalTableRecords(chain._table);
        const inserted = body.map(item => ({
          id: item.id || `gen-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          created_at: item.created_at || new Date().toISOString(),
          ...item,
        }));
        persistLocalTableRecords(chain._table, [...inserted, ...current]);
        notifyDatabaseUpdated(chain._table);
        return { data: inserted[0], error: null, status: 201 };
      }

      notifyDatabaseUpdated(chain._table);
      if (result.data && Array.isArray(result.data) && result.data.length > 0) {
        return { ...result, data: result.data[0] };
      }
      return result;
    },
  };

  return chain;
}

function createUpdateBuilder(table) {
  const chain: any = {
    _table: table,
    _data: {},
    _filters: [],
    _columns: '*',

    eq(col, val) {
      chain._filters.push({ col, op: 'eq', val });
      return chain;
    },

    select(cols = '*') {
      chain._columns = cols;
      return chain;
    },

    async then(resolve) {
      const result = await chain.execute();
      return resolve(result);
    },

    async execute() {
      const params = new URLSearchParams();
      for (const f of chain._filters) {
        params.set(f.col, `${f.op}.${encodeURIComponent(String(f.val))}`);
      }

      const headers: Record<string, string> = {
        Prefer: 'return=representation',
      };

      const result = await request(`/rest/v1/${chain._table}?${params.toString()}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(chain._data),
      });

      if (result.status >= 400 && result.status < 500) {
        return result;
      }

      if (result.error || !result.data) {
        // Memory + localStorage update fallback
        const current = getLocalTableRecords(chain._table);
        let matched = false;
        const updated = current.map(item => {
          const matches = chain._filters.every(f => String(item[f.col]) === String(f.val));
          if (matches) {
            matched = true;
            return { ...item, ...chain._data };
          }
          return item;
        });
        if (matched) {
          persistLocalTableRecords(chain._table, updated);
        }
        notifyDatabaseUpdated(chain._table);
        return { data: chain._data, error: null, status: 200 };
      }

      notifyDatabaseUpdated(chain._table);
      return result;
    },
  };

  return (data) => {
    chain._data = data;
    return chain;
  };
}

function createDeleteBuilder(table) {
  const chain: any = {
    _table: table,
    _filters: [],

    eq(col, val) {
      chain._filters.push({ col, op: 'eq', val });
      return chain;
    },

    async then(resolve) {
      const result = await chain.execute();
      return resolve(result);
    },

    async execute() {
      const params = new URLSearchParams();
      for (const f of chain._filters) {
        params.set(f.col, `${f.op}.${encodeURIComponent(String(f.val))}`);
      }

      const result = await request(`/rest/v1/${chain._table}?${params.toString()}`, {
        method: 'DELETE',
      });

      if (result.error || !result.data) {
        const current = getLocalTableRecords(chain._table);
        const remaining = current.filter(item =>
          !chain._filters.every(f => String(item[f.col]) === String(f.val))
        );
        persistLocalTableRecords(chain._table, remaining);
        notifyDatabaseUpdated(chain._table);
        return { data: null, error: null, status: 200 };
      }

      notifyDatabaseUpdated(chain._table);
      return result;
    },
  };

  return chain;
}

export const supabase = {
  from(table: string) {
    return {
      select(columns = '*') {
        const builder = createQueryBuilder(table);
        builder.select(columns);
        return builder;
      },
      insert(data) {
        return createInsertBuilder(table, data);
      },
      update(data) {
        return createUpdateBuilder(table)(data);
      },
      delete() {
        return createDeleteBuilder(table);
      },
    };
  },

  // Auth stub (mocked for standalone PostgreSQL)
  auth: {
    async signUp({ email, password }) {
      const result = await request('/auth/v1/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      return result;
    },

    async signInWithPassword({ email, password }) {
      const result = await request('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (result.data && result.data.user) {
        return {
          data: {
            user: result.data.user,
            session: { access_token: result.data.access_token, user: result.data.user },
          },
          error: null,
        };
      }
      return { data: null, error: result.error || { message: 'Invalid credentials' } };
    },

    async signOut() {
      return { error: null };
    },

    async getUser() {
      const token = localStorage.getItem('supabase.auth.token');
      if (!token) return { data: { user: null }, error: null };
      const result = await request('/auth/v1/user', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return result;
    },

    async getSession() {
      const result = await supabase.auth.getUser();
      if (result.data?.user) {
        return { data: { session: { access_token: 'local-token', user: result.data.user } }, error: null };
      }
      return { data: { session: null }, error: null };
    },

    onAuthStateChange(callback) {
      return {
        data: {
          subscription: {
            unsubscribe() {
              // no-op
            },
          },
        },
      };
    },
  },

  // Direct PostgreSQL Storage Buckets & Objects (/storage/v1/*)
  storage: {
    from(bucket) {
      const safeBucket = String(bucket || 'product-images').trim().toLowerCase() || 'product-images';
      return {
        async upload(filePath: string, file: File | Blob, _options?: any) {
          try {
            const dataUrl = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = () => reject(new Error('Failed to read image file'));
              reader.readAsDataURL(file);
            });

            const segments = String(filePath || '').split('/').filter(Boolean);
            const filename = segments.pop() || `${Date.now()}.jpg`;
            const folder = segments.join('/') || 'uploads';

            // Upload directly into PostgreSQL storage_objects via backend API (/storage/v1/upload)
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 15000);
            try {
              const resp = await fetch(`${API_BASE}/storage/v1/upload`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bucket: safeBucket, folder, filename, dataUrl }),
                signal: controller.signal,
              });
              clearTimeout(timer);
              const ct = resp.headers.get('content-type') || '';
              if (resp.ok && ct.includes('application/json')) {
                const body = await resp.json();
                return {
                  data: { path: body.path || filePath, publicUrl: body.publicUrl, bucket: body.bucket || safeBucket },
                  error: null,
                };
              }
            } catch {
              clearTimeout(timer);
            }

            // Fallback (offline / static preview): return compressed Data URL directly
            return {
              data: { path: dataUrl, publicUrl: dataUrl, bucket: safeBucket },
              error: null,
            };
          } catch (err: any) {
            return { data: null, error: { message: err?.message || 'Upload failed' } };
          }
        },
        download: async () => ({ data: null, error: { message: 'Storage download not available' } }),
        getPublicUrl(path: string) {
          if (!path) return { data: { publicUrl: '' } };
          if (path.startsWith('data:') || path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
            return { data: { publicUrl: path } };
          }
          return { data: { publicUrl: `/storage/v1/object/public/${safeBucket}/${path}` } };
        },
        async list() {
          const res = await request(`/rest/v1/storage_objects?bucket_id=eq.${encodeURIComponent(safeBucket)}`);
          return { data: Array.isArray(res.data) ? res.data : [], error: res.error || null };
        },
        async remove(paths: string[]) {
          for (const p of paths || []) {
            await fetch(`${API_BASE}/storage/v1/object/${encodeURIComponent(safeBucket)}/${p}`, { method: 'DELETE' }).catch(() => {});
          }
          return { data: paths || [], error: null };
        },
      };
    },
  },

  // Channel (realtime stub)
  channel() {
    return {
      on() {
        return { subscribe: () => ({ unsubscribe() {} }) };
      },
      subscribe() {
        return { unsubscribe() {} };
      },
    };
  },
  // Functions (invoke edge functions)
  functions: {
    async invoke(functionName: string, options: { body?: any; headers?: Record<string, string> } = {}) {
      const result = await request(`/functions/v1/${functionName}`, {
        method: 'POST',
        body: JSON.stringify(options.body || {}),
        headers: options.headers,
      });
      return { data: result.data, error: result.error };
    },
  },

  removeChannel() {},
  removeAllChannels() {},
};

// Direct PostgreSQL client aliases (zero Supabase cloud connection)
export const pgClient = supabase;
export const db = supabase;

export type { Database } from './database.types';
