# 01 — Collapse Data-Only Provider Registry Entries

**Metadata Tracking:**
* **Tanggal Dibuat:** `2026-12-16 01:07:14 WIB`
* **Pembaruan Terakhir:** `2026-12-16 03:12:00 WIB`
* **Status:** `Completed`
* **Target Versi / CalVer:** `v2026.12.1`
* **Kategori:** `Core Domain Logic`
* **Komponen Terkait:** `open-sse/providers/index.js,open-sse/providers/registry/index.js,open-sse/config/provider-entries.js`
* **Tags:** `[registry,providers,refactor,proven]`

---

## 🎯 1. Latar Belakang & Success Criteria

### 1.1 Latar Belakang Masalah
Registry provider terdiri dari 155 file (`open-sse/providers/registry/{id}.js`). 133 di antaranya murni data statis tanpa importer langsung — beban file tanpa nilai. `registry/index.js` mengimpor semuanya statis (auto-generated).

### 1.2 Success Criteria Terukur (Acceptance Criteria)
- [x] SEMUA output (`PROVIDERS`, `PROVIDER_MODELS`, `PROVIDER_OAUTH`, `PROVIDER_MEDIA`) **byte-identik** sebelum/sesudah (hash + deep-equal + urutan kunci).
- [x] 0 regresi pada suite.
- [x] Build produksi hijau; standalone melayani katalog sama.
- [x] 21 modul ber-kode dan 21 modul ber-importer langsung tetap sebagai file.

---

## 🏗️ 2. Arsitektur, Alur Sistem & Keputusan ADR-Lite

### 2.1 Diagram Alur & Topologi (ASCII)
```text
sebelum:  registry/index.js ──import──> 154 file ──> REGISTRY[151] ──build──> PROVIDERS/MODELS/OAUTH/MEDIA
sesudah:  registry/index.js ──┬─ provider-entries.js (110 data) ─┐
                              └─ 41 modul {id}.js (kode/importer) ─┴─ order(151) ──build──> identik
```

### 2.2 Keputusan Arsitektur & Alternatif yang Dipertimbangkan (ADR-Lite)
* **Solusi Terpilih**: data-only → satu modul `open-sse/config/provider-entries.js` (`export default [...]`), digabung `registry/index.js` dengan modul kode dalam urutan asli.
* **Alternatif Lain yang Dipertimbangkan**:
  1. *JSON + import attribute* — **Ditolak karena:** Node 26 menolak `import ... .json` tanpa `with { type:"json" }`, webpack tracing berisiko. Modul `.js` portabel di node/webpack/vitest.
  2. *Kolaps semua 155 file* — **Ditolak karena:** entri ber-fungsi (`modelsFetcher`, oauth helper) tak bisa diserialisasi JSON.
  3. *Kolaps termasuk file ber-importer langsung* — **Ditolak karena:** 21 file diimpor langsung (termasuk named export seperti `GOOGLE_AI_PLAN_USER_AGENT`) — memecah importer.

* **Konsekuensi**: (+) −110 file, −8k LOC config, sumber tunggal lebih mudah. (−) urutan wajib dijaga (ORDER eksplisit) dan ada dua tempat (data + file kode).

---

## 🛡️ 3. Three-Tier Boundaries Matrix

| Tingkatan | Batasan & Aturan Eksekusi |
|---|---|
| **Always Do** | • Verifikasi hash byte-identik tiap langkah.<br/>• Pertahankan urutan insetasi objek (UI iterasi `PROVIDERS`).<br/>• Jaga kontrak raw `REGISTRY` (dipakai `config/providerModels.js`, `services/model.js`). |
| **Ask First** | • Menyentuh file yang punya importer langsung.<br/>• Ubah skema entri. |
| **Never Do** | • Hardcode ID/alias.<br/>• Regenerasi `registry/index.js` dengan parse rapuh (var `p68z` pernah terlewat). |

---

## 🔍 4. Rincian Desain & Spesifikasi Teknis

### 4.1 Modul & Komponen Terkait
* **`open-sse/config/provider-entries.js`** — 110 entri data (array), diedit langsung.
* **`open-sse/providers/registry/index.js`** — `ORDER.map(id => FILE_BY_ID.get(id) || DATA_BY_ID.get(id))`.
* **`open-sse/providers/index.js`** — tidak berubah (build loop tetap).

### 4.2 Snippet Kunci & Kontrak Data
```js
// registry/index.js
import DATA from "../../config/provider-entries.js";
const DATA_BY_ID = new Map(DATA.map((e) => [e.id, e]));
const FILE_BY_ID = new Map([["alicode-intl", p0], /* …41 */]);
export default ["alicode-intl", "alicode", /* …151 */].map((id) => FILE_BY_ID.get(id) || DATA_BY_ID.get(id)).filter(Boolean);
```

### 4.3 Bukti
```text
hash: PROVIDERS 63c82853fb01747e · MODELS f0db6dd479df8be8 · OAUTH 0e5a9d66a3c3f7fd · MEDIA d556e1443749d3fd
counts: 108 / 131 / 30 / 97   (identik pada tree bersih & ter-refactor)
standalone: /v1/models → 999 model (anthropic/* data, gemini/* kode)
```

---

## 📋 Matriks Hasil & Verifikasi

| Item | Sebelum | Sesudah |
|---|---|---|
| File registry | 155 | 45 (41 + index + template + 3 hidden) |
| File data (JSON/JS) | 0 | 1 |
| Output PROVIDERS | — | identik (hash) |

**Test**: 5252 pass / 54 fail (0 regresi). Commit: `1676fe69`.

---

## ⏱️ Riwayat Revisi & Audit Trail
| Tanggal & Waktu | Versi / Commit | Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `2026-12-16 01:07:14 WIB` | `v2026.12.1` | AI / Developer | Skeleton task |
| `2026-12-16 02:10:00 WIB` | `1676fe69` | AI | Kolaps 110 entri, hash-verified |
