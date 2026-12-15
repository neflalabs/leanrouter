# 02 — Dev Server Port Remap and LAN Access

**Metadata Tracking:**
* **Tanggal Dibuat:** `2026-12-16 01:07:14 WIB`
* **Pembaruan Terakhir:** `2026-12-16 03:12:00 WIB`
* **Status:** `Completed`
* **Target Versi / CalVer:** `v2026.12.1`
* **Kategori:** `Audits Maintenance And Bugfixes`
* **Komponen Terkait:** `package.json,next.config.mjs,src/dashboardGuard.js`
* **Tags:** `[dev,lan,network,security]`

---

## 🎯 1. Latar Belakang & Success Criteria

### 1.1 Latar Belakang Masalah
1. Port dev hard-coded (`--port 20127`) — bentrok mengharuskan edit `package.json`.
2. Bind default lokal — tak terjangkau mesin lain.
3. Akses dari LAN tampak "loading terus" saat dibuka dari browser lain.

### 1.2 Success Criteria Terukur
- [x] `PORT`/`HOST` dari env (default `20127` / `0.0.0.0`).
- [x] Terjangkau via IP LAN; loopback tetap 200.
- [x] Akar "loading" dihilangkan (`allowedDevOrigins`).

---

## 🔍 2. Temuan & Perbaikan

### 2.1 🚨 HMR cross-origin diblokir → halaman menggantung
* **File Target**: `next.config.mjs`
* **Akar Masalah (RCA)**: Next.js memblokir request dev resource (`/_next/hmr`) dari Origin non-localhost demi keamanan. Log: `Blocked cross-origin request ... from "10.0.12.19"`. Server sendiri cepat (`/login` 82ms).
* **🧪 Prove-It**:
  ```text
  ❌ sebelum: grep -c "Blocked cross-origin" dev.log = 1, halaman loading
  ✅ sesudah: NEXT_DEV_ORIGINS=10.0.12.19 → blokir 0, login LAN 200
  ```
* **Perbaikan**:
  ```js
  allowedDevOrigins: (process.env.NEXT_DEV_ORIGINS || "").split(",").map(s=>s.trim()).filter(Boolean),
  ```

### 2.2 Port remap
```json
"dev": "next dev --port ${PORT:-20127} --hostname ${HOST:-0.0.0.0}"
```
Dipilih `HOST` (bukan `HOSTNAME`) — `HOSTNAME` biasanya berisi nama mesin (trap).

### 2.3 ⚠️ Keamanan LAN (tetap berlaku)
- Bind LAN membuka `/login` ke jaringan. Guard "default password must be changed before remote access" tetap memblokir `123456` dari LAN (terbukti); password dashboard diganti ke nilai kuat via API lokal.
- **Dev mode lebih lemah dari produksi**: `custom-server.js` (penstempel IP dari socket) tak jalan di `next dev`; deteksi loopback jatuh ke header `Host` yang bisa dipalsukan (`dashboardGuard.js`). Jangan expose dev untuk pekerjaan sensitif — pakai `npm start`.

---

## 📋 3. Matriks Hasil

| Item | Sebelum | Sesudah |
|---|---|---|
| Bentrok port | edit file | `PORT=20129 npm run dev` |
| Bind | localhost | `0.0.0.0` (override `HOST`) |
| LAN dari browser lain | loading (HMR blocked) | termuat |

Commit: `f99ccb80` (port), `ba2f957e` (allowedDevOrigins).

---

## ⏱️ 4. Riwayat Revisi & Audit Trail
| Tanggal & Waktu | Versi / Commit | Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `2026-12-16 01:07:14 WIB` | `v2026.12.1` | AI / Developer | Skeleton task |
| `2026-12-16 02:30:00 WIB` | `f99ccb80` | AI | PORT/HOST env, bind LAN |
| `2026-12-16 02:52:00 WIB` | `ba2f957e` | AI | allowedDevOrigins (fix loading) |
