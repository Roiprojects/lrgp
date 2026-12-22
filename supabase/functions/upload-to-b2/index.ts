const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface B2AuthResponse {
  authorizationToken: string;
  apiUrl: string;
  downloadUrl: string;
  allowed: {
    bucketId: string;
  };
}

interface B2UploadUrlResponse {
  uploadUrl: string;
  authorizationToken: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ success: false, error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const B2_KEY_ID = Deno.env.get('B2_KEY_ID');
    const B2_APPLICATION_KEY = Deno.env.get('B2_APPLICATION_KEY');
    const B2_BUCKET_NAME = Deno.env.get('B2_BUCKET_NAME');

    if (!B2_KEY_ID || !B2_APPLICATION_KEY || !B2_BUCKET_NAME) {
      throw new Error('Backblaze B2 credentials not configured');
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const folder = (formData.get('folder') as string) || '';
    const fileName = (formData.get('fileName') as string) || '';

    if (!(file instanceof File) || !fileName) {
      throw new Error('File and fileName are required');
    }

    // Step 1: Authorize with B2
    const authResponse = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
      method: 'GET',
      headers: {
        Authorization: `Basic ${btoa(`${B2_KEY_ID}:${B2_APPLICATION_KEY}`)}`,
      },
    });

    if (!authResponse.ok) {
      const errText = await authResponse.text();
      throw new Error(`B2 auth failed [${authResponse.status}]: ${errText}`);
    }

    const authData: B2AuthResponse = await authResponse.json();
    const bucketId = authData.allowed?.bucketId;

    if (!bucketId) {
      throw new Error('B2 auth response missing bucketId');
    }

    // Step 2: Get upload URL
    const uploadUrlResponse = await fetch(`${authData.apiUrl}/b2api/v2/b2_get_upload_url`, {
      method: 'POST',
      headers: {
        Authorization: authData.authorizationToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ bucketId }),
    });

    if (!uploadUrlResponse.ok) {
      const errText = await uploadUrlResponse.text();
      throw new Error(`B2 get upload URL failed [${uploadUrlResponse.status}]: ${errText}`);
    }

    const uploadUrlData: B2UploadUrlResponse = await uploadUrlResponse.json();

    // Step 3: Upload the file
    const fileBytes = await file.arrayBuffer();
    const uint8Array = new Uint8Array(fileBytes);
    const hashBuffer = await crypto.subtle.digest('SHA-1', uint8Array);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const sha1 = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

    const b2FileName = folder ? `${folder}/${fileName}` : fileName;

    const uploadResponse = await fetch(uploadUrlData.uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: uploadUrlData.authorizationToken,
        'X-Bz-File-Name': encodeURIComponent(b2FileName),
        'Content-Type': file.type || 'application/octet-stream',
        'X-Bz-Content-Sha1': sha1,
      },
      body: uint8Array,
    });

    if (!uploadResponse.ok) {
      const errText = await uploadResponse.text();
      throw new Error(`B2 upload failed [${uploadResponse.status}]: ${errText}`);
    }

    const uploadResult = await uploadResponse.json();
    const publicUrl = `${authData.downloadUrl}/file/${B2_BUCKET_NAME}/${b2FileName}`;

    return new Response(
      JSON.stringify({
        success: true,
        publicUrl,
        fileName: uploadResult.fileName,
        fileId: uploadResult.fileId,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('upload-to-b2 error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error?.message || 'Upload failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
