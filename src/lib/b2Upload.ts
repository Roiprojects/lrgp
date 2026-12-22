/**
 * Image upload utility with client-side compression.
 * Uploads to local Express storage (/lovable-uploads/...) when running locally,
 * and seamlessly falls back to compressed Data URLs when deployed statically (e.g. Vercel).
 */
import { supabase } from '@/integrations/supabase/client';

const MAX_IMAGE_DIMENSION = 1600;
const JPEG_QUALITY = 0.85;

function resolveStorageBucket(folder: string): string {
  const f = String(folder || '').toLowerCase();
  if (f.includes('fashion')) return 'fashion-images';
  if (f.includes('banner')) return 'banner-images';
  if (f.includes('scheme')) return 'scheme-images';
  if (f.includes('store')) return 'store-images';
  if (f.includes('categor')) return 'category-images';
  if (f.includes('admin')) return 'admin-images';
  return 'product-images';
}

/**
 * Compress image on client side to reduce upload size.
 * Resizes images larger than MAX_IMAGE_DIMENSION and compresses to JPEG when smaller.
 */
export const compressImage = (file: File, maxDim: number = MAX_IMAGE_DIMENSION, quality: number = JPEG_QUALITY): Promise<File> => {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') {
      resolve(file);
      return;
    }

    if (file.size < 250 * 1024) {
      resolve(file);
      return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;

      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      const outputType = file.type === 'image/png' && file.size < 600 * 1024 ? 'image/png' : 'image/jpeg';
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size < file.size) {
            const ext = outputType === 'image/png' ? '.png' : '.jpg';
            const compressed = new File([blob], file.name.replace(/\.\w+$/, ext), {
              type: outputType,
            });
            console.log(`[Upload] Compressed ${(file.size / 1024).toFixed(0)}KB → ${(compressed.size / 1024).toFixed(0)}KB`);
            resolve(compressed);
          } else {
            resolve(file);
          }
        },
        outputType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });
};

export const fileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
};

export const uploadToB2 = async (
  file: File,
  folder: string = '',
  customFileName?: string
): Promise<string> => {
  const processedFile = await compressImage(file);

  const fileExt = processedFile.name.split('.').pop() || 'jpg';
  const fileName = customFileName || `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const filePath = folder ? `${folder}/${fileName}` : `products/${fileName}`;

  const bucketName = resolveStorageBucket(folder);
  console.log(`[Upload] Starting: ${processedFile.name} (${(processedFile.size / 1024).toFixed(1)} KB) → ${bucketName}/${filePath}`);

  const { data, error } = await supabase.storage
    .from(bucketName)
    .upload(filePath, processedFile, {
      cacheControl: '3600',
      upsert: true,
    });

  if (!error && data) {
    const directUrl = (data as any).publicUrl;
    if (directUrl) {
      console.log(`[Upload] Success: ${directUrl.slice(0, 80)}`);
      return directUrl;
    }
    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(data.path);

    console.log(`[Upload] Success: ${publicUrl.slice(0, 80)}`);
    return publicUrl;
  }

  // Final resilient fallback: return compressed Data URL directly
  console.warn(`[Upload] Storage returned error (${error?.message}), falling back to inline image.`);
  const fallbackFile = await compressImage(file, 1000, 0.78);
  return fileToDataUrl(fallbackFile);
};
