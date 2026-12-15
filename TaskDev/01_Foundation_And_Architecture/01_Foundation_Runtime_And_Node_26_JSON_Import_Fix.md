# 01 — Foundation: Runtime and Node 26 JSON Import Fix

**Metadata Tracking:**
* **Tanggal Dibuat:** `2026-12-16 01:07:13 WIB`
* **Pembaruan Terakhir:** `2026-12-16 03:12:00 WIB`
* **Status:** `Completed`
* **Target Versi / CalVer:** `v2026.12.1`
* **Kategori:** `Foundation And Architecture`
* **Komponen Terkait:** `open-sse/providers/registry/index.js,open-sse/config/provider-entries.js,package.json`
* **Tags:** `[runtime,node,build,bug]`

---

## 🎯 1. Ringkasan Eksekutif & Stop-the-Line Triage

### 1.1 Ringkasan Temuan
Host tidak memiliki Node (tanpa node/npm/nvm; apt Debian cuma 18.20.4, di bawah `engines >=20.18.1`). Semua verifikasi awal memakai **bun** yang toleransi ke import JSON. Saat runtime resmi **Node 26** dipakai, `import ... .json` tanpa import-attribute dilempar `ERR_IMPORT_ATTRIBUTE_MISSING` — registry yang baru dikolaps rusak di runtime resmi. Stop-the-line.

### 1.2 Stop-the-Line Checklist
- [x] Reproduksi konsisten di Node 26.
- [x] Prove-It: hash + suite sebelum/sesudah.
- [x] Perbaikan sebelum fitur lain dilanjutkan.

---

## 🔍 2. Temuan Audit, RCA & Prove-It Fixes

### 2.1 🚨 JSON import patah di Node 26
* **File Target**: `open-sse/providers/registry/index.js`
* **Akar Masalah (RCA)**: ESM Node mensyaratkan `with { type: "json" }`; bun/vitest menoleransi tanpa itu, jadi bug tersembunyi hingga verifikasi Node.
* **🧪 Prove-It Test (Reproduction Test)**:
  ```bash
  # ❌ node import provider index → ERR_IMPORT_ATTRIBUTE_MISSING
  # ✅ node import provider index → hash identik dengan tree bersih
  node /tmp/opencode/hash.mjs   # 63c82853fb01747e 108/131/30/97
  ```
* **Cuplikan Perbaikan Kode**:
  ```js
  // ❌
  import DATA from "../../config/provider-entries.json";
  // ✅ modul .js — portabel di node/webpack/vitest, tanpa import-attribute:
  import DATA from "../../config/provider-entries.js";
  ```

### 2.2 🛠️ Runtime terstandar
Node **26.0.0** + npm **11.12.1** dipasang lokal di `~/.local/opt/node26` (tarball resmi nodejs.org). `node_modules` hasil bun dihapus; `npm install` → root 568 paket, tests 44 paket. Lebih banyak test hijau di Node (5251 pass) ketimbang bun (5220).

---

## 📋 3. Matriks Hasil Implementasi & Verifikasi Tes

| No | Modul / File | Isu yang Diperbaiki | Status Perbaikan | Hasil Test |
|---|---|---|---|---|
| 1 | `provider-entries.json → .js` | ERR_IMPORT_ATTRIBUTE_MISSING | **Tuntas** | ✅ hash identik |
| 2 | Runtime Node 26 | verifikasi runtime resmi | **Tuntas** | ✅ suite 5252/54, 0 regresi |

**Hasil Automated Test Suite**:
- Node 26: **5252 pass / 54 fail** (fail = pra-ada; 0 regresi vs HEAD).
- Build produksi: hijau (153 halaman).

---

## ⏱️ 4. Riwayat Revisi & Audit Trail
| Tanggal & Waktu | Versi / Commit | Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `2026-12-16 01:07:13 WIB` | `v2026.12.1` | AI / Developer | Skeleton task |
| `2026-12-16 02:20:00 WIB` | `1676fe69` | AI | JSON→JS, Node 26 sebagai runtime verifikasi |
