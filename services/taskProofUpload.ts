import { supabase } from '@/lib/supabase';

/**
 * Upload proof-of-work photo to Supabase Storage bucket `task_proofs`.
 * Path: `{userId}/{taskId}-{timestamp}.jpg`
 */
export async function uploadTaskProof(params: {
  localUri: string;
  taskId: string;
  userId: string;
}): Promise<string> {
  const { localUri, taskId, userId } = params;

  const ext = localUri.split('.').pop()?.toLowerCase() || 'jpg';
  const mime =
    ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  const path = `${userId}/${taskId}-${Date.now()}.${ext === 'jpg' || ext === 'jpeg' ? 'jpg' : ext}`;

  const response = await fetch(localUri);
  if (!response.ok) {
    throw new Error('Gagal membaca file foto dari perangkat');
  }

  const arrayBuffer = await response.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from('task_proofs')
    .upload(path, arrayBuffer, {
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
