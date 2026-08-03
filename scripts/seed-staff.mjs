/**
 * Seed petugas + admin via Supabase Auth Admin API.
 * Warga daftar dari app; staff hanya lewat script/SQL ini.
 *
 *   node scripts/seed-staff.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const text = fs.readFileSync(filePath, 'utf8');
  for (const line of text.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m) continue;
    const key = m[1];
    const val = m[2].trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv(path.join(__dirname, '../workers/mqtt-bridge/.env'));
loadEnv(path.join(__dirname, '../.env'));

const url = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
const serviceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

if (!url || !serviceKey) {
  console.error(
    'Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (cek workers/mqtt-bridge/.env)'
  );
  process.exit(1);
}

const STAFF = [
  {
    email: 'petugas1@bingo.palembang',
    password: 'BingoPetugas2026!',
    name: 'Budi Petugas',
    role: 'collector',
  },
  {
    email: 'petugas2@bingo.palembang',
    password: 'BingoPetugas2026!',
    name: 'Siti Petugas',
    role: 'collector',
  },
  {
    email: 'admin@bingo.palembang',
    password: 'BingoAdmin2026!',
    name: 'Admin BinGo Palembang',
    role: 'admin',
  },
];

async function adminFetch(pathname, options = {}) {
  const res = await fetch(`${url}/auth/v1${pathname}`, {
    ...options,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { ok: res.ok, status: res.status, body };
}

async function upsertProfile(userId, { name, email, role }) {
  const res = await fetch(`${url}/rest/v1/profiles?on_conflict=id`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify({ id: userId, name, email, role }),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`profiles upsert failed (${res.status}): ${text}`);
  }
}

async function createStaff(account) {
  const { email, password, name, role } = account;

  // Jangan kirim role staff di metadata — trigger DB memaksa 'user'.
  // Role final di-set lewat upsert profiles.
  let { ok, status, body } = await adminFetch('/admin/users', {
    method: 'POST',
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: { name },
    }),
  });

  let userId = body?.id || body?.user?.id;

  if (!ok && (status === 422 || status === 400)) {
    const list = await adminFetch(`/admin/users?page=1&per_page=200`, {
      method: 'GET',
    });
    const users = list.body?.users || [];
    const existing = users.find(
      (u) => (u.email || '').toLowerCase() === email.toLowerCase()
    );
    if (!existing) {
      throw new Error(
        `create ${email} failed (${status}): ${JSON.stringify(body)}`
      );
    }
    userId = existing.id;
    await adminFetch(`/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify({
        password,
        email_confirm: true,
        user_metadata: { name },
      }),
    });
    console.log(`↻ updated existing auth user: ${email}`);
  } else if (!ok) {
    throw new Error(
      `create ${email} failed (${status}): ${JSON.stringify(body)}`
    );
  } else {
    console.log(`✓ created auth user: ${email}`);
  }

  try {
    await upsertProfile(userId, { name, email, role });
    console.log(`  → profiles.role = ${role}`);
  } catch (err) {
    if (role === 'admin') {
      console.warn(
        `  ⚠ Belum bisa set role admin. Jalankan 004a→004b→005 lalu ulang: node scripts/seed-staff.mjs`
      );
      console.warn(`  ${err.message}`);
    } else {
      throw err;
    }
  }

  // Mirror role into JWT metadata so login still routes correctly if
  // profiles RLS briefly breaks (e.g. infinite recursion before 006).
  await adminFetch(`/admin/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify({
      user_metadata: { name, role },
      app_metadata: { role },
    }),
  });
  console.log(`  → auth metadata.role = ${role}`);
}

try {
  console.log('Seeding staff accounts…');
  for (const account of STAFF) {
    await createStaff(account);
  }
  console.log('\nSelesai. Login dengan:');
  for (const a of STAFF) {
    console.log(`  ${a.role.padEnd(10)} ${a.email} / ${a.password}`);
  }
} catch (err) {
  console.error(err);
  console.error(
    '\nJika error soal enum "admin": jalankan dulu supabase/migrations/004_admin_role_staff_rls.sql di SQL Editor.'
  );
  process.exit(1);
}
