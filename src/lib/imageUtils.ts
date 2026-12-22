import { supabase } from '@/integrations/supabase/client';

/**
 * Convert base64 string to File object
 */
export const base64ToFile = (base64: string, filename: string): File => {
  // Handle data URL format
  const base64Data = base64.includes('base64,') 
    ? base64.split('base64,')[1] 
    : base64;
  
  // Decode base64
  const byteCharacters = atob(base64Data);
  const byteNumbers = new Array(byteCharacters.length);
  
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: 'image/png' });
  
  return new File([blob], filename, { type: 'image/png' });
};

/**
 * Upload generated image to Backblaze B2
 */
export const uploadGeneratedImage = async (
  file: File, 
  bucket: string
): Promise<string> => {
  const { uploadToB2 } = await import('@/lib/b2Upload');
  return uploadToB2(file, bucket);
};

/**
 * Generate unique filename with prefix
 */
export const generateFilename = (prefix: string): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return `${prefix}_ai_${timestamp}_${random}.png`;
};
