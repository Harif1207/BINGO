/**
 * Convert a local image URI (from camera/gallery) into raw bytes suitable for
 * Supabase Storage upload.
 *
 * Why: on Android/Expo, `fetch(fileUri).arrayBuffer()` frequently resolves to a
 * 0-byte buffer, so uploads "succeed" but store an empty file (the silent-fail
 * bug). Reading the file as base64 via expo-file-system and decoding it to a
 * Uint8Array is reliable across platforms.
 */
import { readAsStringAsync, EncodingType } from 'expo-file-system/legacy';

const B64_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Decode a base64 string to bytes without relying on atob (not in RN). */
export function base64ToBytes(base64: string): Uint8Array {
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, '');
  const lookup = new Uint8Array(256);
  for (let i = 0; i < B64_CHARS.length; i++) {
    lookup[B64_CHARS.charCodeAt(i)] = i;
  }

  let bufferLength = Math.floor((clean.length * 3) / 4);
  if (clean.endsWith('==')) bufferLength -= 2;
  else if (clean.endsWith('=')) bufferLength -= 1;

  const bytes = new Uint8Array(Math.max(0, bufferLength));
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const e1 = lookup[clean.charCodeAt(i)];
    const e2 = lookup[clean.charCodeAt(i + 1)];
    const e3 = lookup[clean.charCodeAt(i + 2)];
    const e4 = lookup[clean.charCodeAt(i + 3)];

    if (p < bytes.length) bytes[p++] = (e1 << 2) | (e2 >> 4);
    if (p < bytes.length) bytes[p++] = ((e2 & 15) << 4) | (e3 >> 2);
    if (p < bytes.length) bytes[p++] = ((e3 & 3) << 6) | (e4 & 63);
  }
  return bytes;
}

/**
 * Read a local image file into a Uint8Array. Tries expo-file-system (reliable),
 * falls back to fetch()/arrayBuffer() for remote/data URIs.
 */
export async function imageUriToBytes(localUri: string): Promise<Uint8Array> {
  const isFileUri = localUri.startsWith('file://') || localUri.startsWith('/');

  if (isFileUri) {
    const base64 = await readAsStringAsync(localUri, {
      encoding: EncodingType.Base64,
    });
    const bytes = base64ToBytes(base64);
    if (bytes.length === 0) {
      throw new Error('File foto kosong / tidak terbaca dari perangkat');
    }
    return bytes;
  }

  const response = await fetch(localUri);
  if (!response.ok) {
    throw new Error('Gagal membaca foto dari perangkat');
  }
  const arrayBuffer = await response.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  if (bytes.length === 0) {
    throw new Error('File foto kosong / tidak terbaca');
  }
  return bytes;
}

export function mimeFromUri(localUri: string): { ext: string; mime: string } {
  const raw = localUri.split('?')[0].split('.').pop()?.toLowerCase() || 'jpg';
  const ext = raw === 'jpeg' ? 'jpg' : raw;
  const mime =
    ext === 'png'
      ? 'image/png'
      : ext === 'webp'
        ? 'image/webp'
        : 'image/jpeg';
  return { ext: ext === 'jpg' || ext === 'png' || ext === 'webp' ? ext : 'jpg', mime };
}
