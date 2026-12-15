# 02 — English and Indonesian Locales Only

**Metadata Tracking:**
* **Tanggal Dibuat:** `2026-12-16 01:07:14 WIB`
* **Pembaruan Terakhir:** `2026-12-16 03:12:00 WIB`
* **Status:** `Completed`
* **Target Versi / CalVer:** `v2026.12.1`
* **Kategori:** `UI UX And Client Experience`
* **Komponen Terkait:** `src/i18n/config.js,src/shared/components/LanguageSwitcher.js,src/shared/constants/locales.js,public/i18n/literals`
* **Tags:** `[i18n,locale,cleanup]`

---

## 🎯 1. Latar Belakang & Success Criteria

### 1.1 Latar Belakang Masalah
35 locale terdaftar (`LOCALES`), 34 file literal. Tujuan: tampilkan hanya **English + Indonesia**; locale tak dikenal jatuh ke English.

### 1.2 Success Criteria Terukur (Acceptance Criteria)
- [x] `LOCALES = ["en","id"]`; `normalizeLocale` untuk nilai lain → `en`.
- [x] 33 file literal terhapus; `id.json` valid (1509 kunci).
- [x] `/api/locale` menolak locale terhapus (400).
- [x] Pemilih bahasa menampilkan 2 opsi.

---

## 🏗️ 2. Arsitektur & Keputusan (ADR-Lite)

### 2.1 Diagram Alur
```text
LanguageSwitcher / HeaderLanguage ──LOCALES──> ["en","id"]
runtime.js: locale==="en" → tanpa fetch (source); else fetch /i18n/literals/{locale}.json
/api/locale POST ──isSupportedLocale──> 400 bila di luar ["en","id"]
cookie lama (mis. "vi") ──normalizeLocale──> "en"   (tidak crash)
```

### 2.2 Keputusan
* **Solusi**: persempit `LOCALES` (satu-satunya sumber kebenaran; semua konsumen mengiterasi darinya), pangkas `normalizeLocale` + peta bendera, hapus 33 literal.
* **Ditolak**: menyembunyikan opsi di UI saja — literal tetap terkirim dan locale lama masih bisa dipilih via cookie/API.
* **Konsekuensi**: WENYAN (`zh-CN/zh-TW`) tak terjangkau dari locale UI (konstanta dibiarkan, tak terhubung).

---

## 🔍 3. Rincian

```js
// config.js (sesudah)
export const LOCALES = ["en", "id"];
export function normalizeLocale(locale) {
  if (locale === "en") return "en";
  if (locale === "id") return "id";
  return DEFAULT_LOCALE; // "en"
}
```

**Bukti**:
```text
LOCALES: en,id · normalize(vi)->en · isSupported(vi)->false · isSupported(id)->true
/i18n/literals/id.json -> 200 · vi.json -> 404 · POST /api/locale {locale:"vi"} -> 400
tests: locale-preference + api-key-visibility-guidance = 9 pass
```

---

## ⏱️ Riwayat Revisi & Audit Trail
| Tanggal & Waktu | Versi / Commit | Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `2026-12-16 01:07:14 WIB` | `v2026.12.1` | AI / Developer | Skeleton task |
| `2026-12-16 03:05:00 WIB` | `f1b2c7f4` | AI | EN+ID saja; 33 literal dihapus |
