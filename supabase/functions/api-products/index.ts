const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}

const jsonResponse = (body: object, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const createSupabaseClient = async () => {
  const { createClient } = await import('npm:@supabase/supabase-js@2');
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  );
};

const fetchWithTimeout = async (url: string, init: RequestInit, timeoutMs: number, step: string) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (err: any) {
    clearTimeout(id);
    if (err?.name === 'AbortError') {
      throw new Error(`${step} timed out after ${timeoutMs / 1000}s`);
    }
    throw new Error(`${step} network error: ${err?.message || 'unknown'}`);
  }
};

/**
 * Returns B2 upload credentials (upload URL + auth token) without transferring the file.
 * The client then uploads directly to B2, bypassing the edge function proxy.
 */
const handleGetUploadUrl = async (formData: FormData) => {
  const B2_KEY_ID = Deno.env.get('B2_KEY_ID');
  const B2_APPLICATION_KEY = Deno.env.get('B2_APPLICATION_KEY');
  const B2_BUCKET_NAME = Deno.env.get('B2_BUCKET_NAME');

  if (!B2_KEY_ID || !B2_APPLICATION_KEY || !B2_BUCKET_NAME) {
    return jsonResponse({ success: false, error: 'B2 credentials not configured', step: 'config' }, 500);
  }

  const fileName = formData.get('fileName') as string;
  const folder = (formData.get('folder') as string) || '';

  if (!fileName) {
    return jsonResponse({ success: false, error: 'fileName is required', step: 'validate' }, 400);
  }

  // Step 1: Authorize with B2 (15s timeout)
  const authResponse = await fetchWithTimeout(
    'https://api.backblazeb2.com/b2api/v2/b2_authorize_account',
    {
      method: 'GET',
      headers: { Authorization: 'Basic ' + btoa(`${B2_KEY_ID}:${B2_APPLICATION_KEY}`) },
    },
    15_000,
    'B2 authorize'
  );

  if (!authResponse.ok) {
    const errText = await authResponse.text();
    return jsonResponse({ success: false, error: `B2 auth failed [${authResponse.status}]: ${errText.substring(0, 200)}`, step: 'authorize' }, 502);
  }

  const authData = await authResponse.json();
  const bucketId = authData?.allowed?.bucketId;
  if (!bucketId) {
    return jsonResponse({ success: false, error: 'B2 auth response missing bucketId', step: 'authorize' }, 502);
  }

  // Step 2: Get upload URL (15s timeout)
  const uploadUrlResponse = await fetchWithTimeout(
    `${authData.apiUrl}/b2api/v2/b2_get_upload_url`,
    {
      method: 'POST',
      headers: {
        Authorization: authData.authorizationToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ bucketId }),
    },
    15_000,
    'B2 get_upload_url'
  );

  if (!uploadUrlResponse.ok) {
    const errText = await uploadUrlResponse.text();
    return jsonResponse({ success: false, error: `B2 get upload URL failed [${uploadUrlResponse.status}]: ${errText.substring(0, 200)}`, step: 'get_upload_url' }, 502);
  }

  const uploadUrlData = await uploadUrlResponse.json();
  const b2FileName = folder ? `${folder}/${fileName}` : fileName;

  return jsonResponse({
    success: true,
    uploadUrl: uploadUrlData.uploadUrl,
    authToken: uploadUrlData.authorizationToken,
    b2FileName,
    downloadUrl: authData.downloadUrl,
    bucketName: B2_BUCKET_NAME,
  });
};

/**
 * Full proxy upload (fallback) — receives file and uploads to B2.
 */
const handleProxyUpload = async (formData: FormData) => {
  const B2_KEY_ID = Deno.env.get('B2_KEY_ID');
  const B2_APPLICATION_KEY = Deno.env.get('B2_APPLICATION_KEY');
  const B2_BUCKET_NAME = Deno.env.get('B2_BUCKET_NAME');

  if (!B2_KEY_ID || !B2_APPLICATION_KEY || !B2_BUCKET_NAME) {
    return jsonResponse({ success: false, error: 'B2 credentials not configured', step: 'config' }, 500);
  }

  const file = formData.get('file');
  const folder = (formData.get('folder') as string) || '';
  const fileName = formData.get('fileName') as string;

  if (!(file instanceof File) || !fileName) {
    return jsonResponse({ success: false, error: 'File and fileName are required', step: 'validate' }, 400);
  }

  const authResponse = await fetchWithTimeout(
    'https://api.backblazeb2.com/b2api/v2/b2_authorize_account',
    {
      method: 'GET',
      headers: { Authorization: 'Basic ' + btoa(`${B2_KEY_ID}:${B2_APPLICATION_KEY}`) },
    },
    15_000,
    'B2 authorize'
  );

  if (!authResponse.ok) {
    const errText = await authResponse.text();
    return jsonResponse({ success: false, error: `B2 auth failed [${authResponse.status}]: ${errText.substring(0, 200)}`, step: 'authorize' }, 502);
  }

  const authData = await authResponse.json();
  const bucketId = authData?.allowed?.bucketId;
  if (!bucketId) {
    return jsonResponse({ success: false, error: 'B2 auth response missing bucketId', step: 'authorize' }, 502);
  }

  const uploadUrlResponse = await fetchWithTimeout(
    `${authData.apiUrl}/b2api/v2/b2_get_upload_url`,
    {
      method: 'POST',
      headers: {
        Authorization: authData.authorizationToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ bucketId }),
    },
    15_000,
    'B2 get_upload_url'
  );

  if (!uploadUrlResponse.ok) {
    const errText = await uploadUrlResponse.text();
    return jsonResponse({ success: false, error: `B2 get upload URL failed [${uploadUrlResponse.status}]: ${errText.substring(0, 200)}`, step: 'get_upload_url' }, 502);
  }

  const uploadUrlData = await uploadUrlResponse.json();

  const fileBytes = await file.arrayBuffer();
  const uint8Array = new Uint8Array(fileBytes);
  const hashBuffer = await crypto.subtle.digest('SHA-1', uint8Array);
  const sha1 = Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('');

  const b2FileName = folder ? `${folder}/${fileName}` : fileName;

  const uploadResponse = await fetchWithTimeout(
    uploadUrlData.uploadUrl,
    {
      method: 'POST',
      headers: {
        Authorization: uploadUrlData.authorizationToken,
        'X-Bz-File-Name': encodeURIComponent(b2FileName),
        'Content-Type': file.type || 'application/octet-stream',
        'Content-Length': uint8Array.length.toString(),
        'X-Bz-Content-Sha1': sha1,
      },
      body: uint8Array,
    },
    60_000,
    'B2 file_upload'
  );

  if (!uploadResponse.ok) {
    const errText = await uploadResponse.text();
    return jsonResponse({ success: false, error: `B2 upload failed [${uploadResponse.status}]: ${errText.substring(0, 200)}`, step: 'file_upload' }, 502);
  }

  const uploadResult = await uploadResponse.json();
  const publicUrl = `${authData.downloadUrl}/file/${B2_BUCKET_NAME}/${b2FileName}`;

  return jsonResponse({
    success: true,
    publicUrl,
    fileName: uploadResult.fileName,
    fileId: uploadResult.fileId,
  });
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    if (req.method === 'POST') {
      let formData: FormData;
      try {
        formData = await req.formData();
      } catch (e: any) {
        return jsonResponse({ success: false, error: 'Invalid form data: ' + (e?.message || ''), step: 'parse' }, 400);
      }

      const action = (formData.get('action') as string) || '';

      if (action === 'get_upload_url') {
        // Lightweight: just returns B2 credentials (~2-5s)
        return await handleGetUploadUrl(formData);
      }

      // Fallback: full proxy upload
      return await handleProxyUpload(formData);
    }

    // GET: product listing
    const supabase = await createSupabaseClient();
    const url = new URL(req.url);
    const categoryId = url.searchParams.get('category_id');
    const featured = url.searchParams.get('featured');
    const limit = url.searchParams.get('limit');

    let query = supabase
      .from('products')
      .select('*')
      .eq('is_active', true);

    if (categoryId) query = query.eq('category_id', categoryId);
    if (featured === 'true') query = query.eq('is_featured', true);
    if (limit) query = query.limit(parseInt(limit));
    query = query.order('sort_order', { ascending: true });

    const { data: products, error } = await query;
    if (error) throw error;

    return jsonResponse({
      success: true,
      data: products,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('API Error:', error);
    return jsonResponse(
      { success: false, error: error.message, timestamp: new Date().toISOString() },
      500
    );
  }
});
