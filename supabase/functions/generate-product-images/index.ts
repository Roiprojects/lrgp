import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { product } = await req.json();
    if (!product || !product.id) {
      return new Response(JSON.stringify({ error: "Product data required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const imageUrls: string[] = [];
    const prompts = [
      `Generate a professional jewelry product photograph of: "${product.name}". ${product.description || ''}. Features: ${(product.features || []).join(', ')}. Weight: ${product.weight || 'N/A'}. Style: Professional studio photography, white background, high-quality catalog image, detailed craftsmanship visible, golden warm lighting, 8K resolution, photorealistic jewelry product shot.`,
      `Generate a detailed close-up angle view of jewelry: "${product.name}". ${product.short_description || product.description || ''}. Show intricate details and craftsmanship. Style: Macro photography, soft bokeh background, golden warm lighting, luxury jewelry catalog, detailed texture visible, photorealistic, 8K resolution.`,
    ];

    for (let i = 0; i < prompts.length; i++) {
      try {
        console.log(`Generating image ${i + 1} for product: ${product.name}`);
        
        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash-image",
            messages: [
              { role: "user", content: prompts[i] }
            ],
            modalities: ["image", "text"],
          }),
        });

        if (!response.ok) {
          if (response.status === 429) {
            console.log("Rate limited, waiting 5 seconds...");
            await new Promise(r => setTimeout(r, 5000));
            // Retry once
            const retryResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${LOVABLE_API_KEY}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model: "google/gemini-2.5-flash-image",
                messages: [{ role: "user", content: prompts[i] }],
                modalities: ["image", "text"],
              }),
            });
            if (!retryResponse.ok) {
              console.error(`Retry failed for image ${i + 1}: ${retryResponse.status}`);
              continue;
            }
            const retryData = await retryResponse.json();
            const retryImageUrl = retryData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
            if (retryImageUrl) {
              const uploadedUrl = await uploadBase64Image(supabase, retryImageUrl, product.id, i);
              if (uploadedUrl) imageUrls.push(uploadedUrl);
            }
            continue;
          }
          if (response.status === 402) {
            return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits in Settings → Workspace → Usage." }), {
              status: 402,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          }
          console.error(`AI gateway error for image ${i + 1}: ${response.status}`);
          continue;
        }

        const data = await response.json();
        const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (imageUrl) {
          const uploadedUrl = await uploadBase64Image(supabase, imageUrl, product.id, i);
          if (uploadedUrl) imageUrls.push(uploadedUrl);
        }

        // Delay between images to avoid rate limiting
        if (i < prompts.length - 1) {
          await new Promise(r => setTimeout(r, 2000));
        }
      } catch (imgError) {
        console.error(`Error generating image ${i + 1}:`, imgError);
      }
    }

    // Update product in database
    if (imageUrls.length > 0) {
      const updateData: any = {};
      if (!product.main_image || product.main_image === '') {
        updateData.main_image = imageUrls[0];
      }
      updateData.gallery_images = [
        ...(product.gallery_images || []),
        ...imageUrls,
      ];

      const { error: updateError } = await supabase
        .from("products")
        .update(updateData)
        .eq("id", product.id);

      if (updateError) {
        console.error("Error updating product:", updateError);
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      imageUrls,
      productId: product.id 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("generate-product-images error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function uploadBase64Image(
  supabase: any,
  base64Url: string,
  productId: string,
  index: number
): Promise<string | null> {
  try {
    // Extract base64 data
    const base64Data = base64Url.split(",")[1];
    if (!base64Data) return null;

    const binaryStr = atob(base64Data);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    const filePath = `ai-generated/${productId}/${Date.now()}-${index}.png`;

    const { data, error } = await supabase.storage
      .from("product-images")
      .upload(filePath, bytes, {
        contentType: "image/png",
        upsert: true,
      });

    if (error) {
      console.error("Upload error:", error);
      return null;
    }

    const { data: { publicUrl } } = supabase.storage
      .from("product-images")
      .getPublicUrl(data.path);

    return publicUrl;
  } catch (e) {
    console.error("Upload base64 error:", e);
    return null;
  }
}
