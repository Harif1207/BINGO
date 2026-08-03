# Deploy Bridge Gratis — tanpa laptop hidup

ESP32 → HiveMQ → **bridge di cloud** → Supabase → app. Laptop boleh mati.

## Opsi A (aktif sekarang): GitHub Actions — gratis, tanpa kartu

Workflow: `.github/workflows/mqtt-bridge.yml` (di branch `main`)

- Repo publik → Actions gratis
- Cron ~tiap 20 menit menjalankan bridge ~24 menit
- Secrets GitHub sudah di-set: `MQTT_*`, `SUPABASE_*`

Status sekarang: https://github.com/Harif1207/BINGO/actions/workflows/mqtt-bridge.yml

```bash
gh run list --repo Harif1207/BINGO --workflow mqtt-bridge.yml --limit 5
```

Uji (laptop hanya untuk simulator, bridge tetap di Actions):

```bash
cd workers/mqtt-bridge
BIN_ID=bin-001 PERSENTASE=77 npm run simulate
```

**Catatan jujur:** bisa ada jeda singkat saat ganti job; cron GitHub kadang delay. Cukup untuk demo/sidang.

---

## Opsi B: Render Free (wajib daftar kartu, biaya tetap Rp 0)

Render menolak create Free tanpa [Billing](https://dashboard.render.com/billing). Setelah kartu terdaftar, pakai `render.yaml` + keep-alive ping `/health` tiap 10 menit.

---

## Checklist sidang

- [ ] Actions run hijau (atau Render Live)
- [ ] Simulator/ESP32 publish → isi tong di app update
- [ ] Tidak perlu `npm start` bridge di laptop
