# 03 — Remove Donate 9English 9Remote Promos

**Metadata Tracking:**
* **Tanggal Dibuat:** `2026-12-16 01:07:15 WIB`
* **Pembaruan Terakhir:** `2026-12-16 03:12:00 WIB`
* **Status:** `Completed`
* **Target Versi / CalVer:** `v2026.12.1`
* **Kategori:** `UI UX And Client Experience`
* **Komponen Terkait:** `src/shared/components/Header.js,src/shared/components/Sidebar.js,public/i18n/literals`
* **Tags:** `[ui,cleanup]`

---

## 🎯 1. Latar Belakang & Success Criteria

### 1.1 Latar Belakang Masalah
Hapus seluruh jejak UI: tombol **Donate**, tautan **9English**, **9Remote** (promo pihak ketiga).

### 1.2 Success Criteria Terukur
- [x] Donate: tombol Header + `DonateModal` + `donateUrl` config dihapus.
- [x] Sidebar: tautan 9Remote & 9English dihapus.
- [x] Komponen promo tak terpakai dihapus; barrel dibersihkan.
- [x] Kunci i18n orphan (`Donate`, `Get 9Remote`, `9Remote`) dibuang dari literal.

---

## 🔍 2. Rincian

| Target | Aksi |
|---|---|
| `Header.js` | buang tombol `volunteer_activism`, state `donateOpen`, import + pemakaian `DonateModal` |
| `DonateModal.js` | dihapus |
| `constants/config.js` | `GITHUB_CONFIG.donateUrl` dihapus |
| `Sidebar.js` | blok `9remote.cc` + `9english.net` dihapus |
| `NineRemoteButton.js`, `NineRemotePromoModal.js` | dihapus (0 importer) |
| `components/index.js` | export `NineRemoteButton` dihapus |
| `public/i18n/literals/*` | kunci orphan dihapus (6 file, 13 kunci) |

**Catatan**: `fa.json` memiliki format non-standar (tanpa spasi setelah `:`) — diedit baris-per-baris agar diff minimal, bukan re-serialize.

**Bukti**: grep `donate|9remote|9english|NineRemote` di `src` → CLEAN; literal → CLEAN; JSON valid.

---

## ⏱️ Riwayat Revisi & Audit Trail
| Tanggal & Waktu | Versi / Commit | Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `2026-12-16 01:07:15 WIB` | `v2026.12.1` | AI / Developer | Skeleton task |
| `2026-12-16 02:40:00 WIB` | `9bf540f1`,`db7d3e15` | AI | Promo & kunci i18n dihapus |
