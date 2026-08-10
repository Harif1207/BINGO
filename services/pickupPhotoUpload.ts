import { supabase } from '@/lib/supabase';
import { imageUriToBytes, mimeFromUri } from '@/services/imageBytes';

/**
 * Upload foto sampah warga saat request pickup → bucket `pickup_proofs`.
 */
export async function uploadPickupPhoto(params: {
  localUri: string;
  userId: string;
}): Promise<string> {
  const { localUri, userId } = params;
  const { ext, mime } = mimeFromUri(localUri);
  const path = `${userId}/${Date.now()}.${ext}`;
  const bytes = await imageUriToBytes(localUri);

  const { error } = await supabase.storage
    .from('pickup_proofs')
    .upload(path, bytes, { contentType: mime, upsert: true });

  if (error) {
    throw new Error(error.message || 'Upload foto sampah gagal');
  }

  const { data } = supabase.storage.from('pickup_proofs').getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error('URL publik foto sampah tidak tersedia');
  }
  return data.publicUrl;
}
