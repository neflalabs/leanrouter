# 01 — leanrouter Display Rebrand

**Metadata Tracking:**
* **Tanggal Dibuat:** `2026-12-16 01:07:15 WIB`
* **Pembaruan Terakhir:** `2026-12-16 03:12:00 WIB`
* **Status:** `Completed`
* **Target Versi / CalVer:** `v2026.12.1`
* **Kategori:** `UI UX And Client Experience`
* **Komponen Terkait:** `src/app/layout.js,src/app/manifest.js,src/shared/constants/config.js,src/shared/components,src/app/landing`
* **Tags:** `[brand,ui,rebrand]`

---

## 🎯 1. Latar Belakang & Success Criteria

### 1.1 Latar Belakang Masalah
Rebrand tampilan "9Router" → "leanrouter" **tanpa** memecah kontrak publik (path data, nama paket, cookie/header, env, URL, kunci config yang ditulis ke CLI pengguna).

### 1.2 Success Criteria Terukur (Acceptance Criteria)
- [x] Nama produk di layar = "leanrouter" (judul/manifest, chrome landing, login, salinan dashboard, pesan setup CLI-tools).
- [x] 0 perubahan pada token kontrak (diverifikasi dengan grep terhitung).
- [x] Build hijau (153 halaman) + test terkait lolos.

---

## 🏗️ 2. Keputusan (ADR-Lite)

* **Solusi Terpilih**: penggantian per-baris, hanya baris yang **seluruh** kemunculan `9Router` adalah teks tampilan.
* **Ditolak**: penggantian global token — akan merusak `entry.name === "9Router"` (pencocokan config), `custom:9Router-*` (id model persist), marker `# managed by 9Router` (detektor), nama root CA MITM yang sudah terinstall, dan `User-Agent`.
* **Konsekuensi**: (−) sebagian salinan (mis. baris bercampur `[model.9router]`) sengaja tetap "9Router" demi keamanan.

---

## 🛡️ 3. Three-Tier Boundaries Matrix

| Tingkatan | Batasan & Aturan Eksekusi |
|---|---|
| **Always Do** | • Verifikasi token kontrak tetap utuh setelah edit.<br/>• Cek compile (dev + build). |
| **Ask First** | • Rebrand README/docs/landing copy.<br/>• Ubah nama paket/path data/URL. |
| **Never Do** | • Mengubah string yang dicocokkan untuk baca/hapus config lama.<br/>• Mengganti nama CA/cookie/header yang sudah live. |

---

## 🔍 4. Rincian Desain & Spesifikasi Teknis

### 4.1 Sumber Nama
* `APP_CONFIG.name` (`src/shared/constants/config.js`) — dipakai Sidebar/Footer/profile.
* `src/app/layout.js` (title), `src/app/manifest.js` (name/short_name).
* Chrome landing (`Navigation`, `Footer`, `GetStarted`, `HowItWorks`, `FlowAnimation`, `page.js`), `login/page.js`.
* Salinan dashboard + pesan `api/cli-tools/*` dan `constants/cliTools.js`.

### 4.2 Kontrak yang DIPERTAHANKAN (contoh, terverifikasi)
```text
~/.9router · npm "9router"/"9router-app" · https://9router.com
X-9r-real-ip · 9r_mimo_login · NINEROUTER_*
[model_providers.9router] · providers.9router · custom:9Router-* · "managed by 9Router"
"9Router MITM Root CA" · User-Agent: "9Router"
```

---

## 📋 Matriks Hasil & Verifikasi

| Item | Nilai |
|---|---|
| Substitusi tampilan | 115 (45 file) |
| Token kontrak utuh | ✅ (custom:9Router=14, managed by=6, CA=4, UA=3, dst.) |
| Build | ✅ 153 halaman |
| Test terkait | ✅ 93 pass |

Commit: `ba2f957e` (+ `db7d3e15` kunci i18n orphan).

---

## ⏱️ Riwayat Revisi & Audit Trail
| Tanggal & Waktu | Versi / Commit | Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `2026-12-16 01:07:15 WIB` | `v2026.12.1` | AI / Developer | Skeleton task |
| `2026-12-16 02:58:00 WIB` | `ba2f957e` | AI | Rebrand tampilan; kontrak publik utuh |
