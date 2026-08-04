import { supabase } from '@/lib/supabase';

/**
 * Upload complaint evidence to Supabase Storage `complaint_proofs`.
 * Falls back to a data-URI (base64) if the bucket is missing so submit still works.
 */
export async function resolveComplaintPhotoUrl(params: {
  localUri: string;
  userId: string;
}): Promise<string> {
  const { localUri, userId } = params;

  const ext = localUri.split('.').pop()?.toLowerCase()?.split('?')[0] || 'jpg';
  const safeExt = ext === 'jpeg' || ext === 'jpg' ? 'jpg' : ext === 'png' ? 'png' : ext === 'webp' ? 'webp' : 'jpg';
  const mime =
    safeExt === 'png' ? 'image/png' : safeExt === 'webp' ? 'image/webp' : 'image/jpeg';
  const path = `${userId}/${Date.now()}.${safeExt}`;

  const response = await fetch(localUri);
  if (!response.ok) {
    throw new Error('Gagal membaca foto dari perangkat');
  }

  const arrayBuffer = await response.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from('complaint_proofs')
    .upload(path, arrayBuffer, {
      contentType: mime,
      upsert: true,
    });

  if (!uploadError) {
    const { data } = supabase.storage.from('complaint_proofs').getPublicUrl(path);
    if (data?.publicUrl) return data.publicUrl;
  }

  // Fallback: store as data URI in complaints.photo_url (no mock)
  const bytes = new Uint8Array(arrayBuffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  if (typeof globalThis.btoa !== 'function') {
    throw new Error(
      uploadError?.message ||
        'Upload gagal. Jalankan migrasi 007 (bucket complaint_proofs) di Supabase.'
    );
  }
  return `data:${mime};base64,${globalThis.btoa(binary)}`;
}
