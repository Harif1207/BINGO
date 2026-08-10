import { supabase } from '@/lib/supabase';
import { imageUriToBytes, mimeFromUri } from '@/services/imageBytes';

/**
 * Upload proof-of-work photo to Supabase Storage bucket `task_proofs`.
 * Path: `{userId}/{taskId}-{kind}-{timestamp}.jpg`
 * kind = before | after | proof
 */
export async function uploadTaskProof(params: {
  localUri: string;
  taskId: string;
  userId: string;
  kind?: 'before' | 'after' | 'proof';
}): Promise<string> {
  const { localUri, taskId, userId, kind = 'proof' } = params;

  const { ext, mime } = mimeFromUri(localUri);
  const path = `${userId}/${taskId}-${kind}-${Date.now()}.${ext}`;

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
