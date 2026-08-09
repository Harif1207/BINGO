import { supabase } from '@/lib/supabase';
import { imageUriToBytes, mimeFromUri } from '@/services/imageBytes';

/**
 * Upload proof-of-work photo to Supabase Storage bucket `task_proofs`.
 * Path: `{userId}/{taskId}-{timestamp}.jpg`
 *
 * Reads the file via expo-file-system (base64 → bytes) to avoid the Android
 * empty-buffer bug from fetch().arrayBuffer().
 */
export async function uploadTaskProof(params: {
  localUri: string;
  taskId: string;
  userId: string;
}): Promise<string> {
  const { localUri, taskId, userId } = params;

  const { ext, mime } = mimeFromUri(localUri);
  const path = `${userId}/${taskId}-${Date.now()}.${ext}`;

  const bytes = await imageUriToBytes(localUri);

  const { error: uploadError } = await supabase.storage
    .from('task_proofs')
    .upload(path, bytes, {
      contentType: mime,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Upload bukti gagal');
  }

  const { data } = supabase.storage.from('task_proofs').getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error('URL publik bukti tidak tersedia');
  }

  return data.publicUrl;
}
