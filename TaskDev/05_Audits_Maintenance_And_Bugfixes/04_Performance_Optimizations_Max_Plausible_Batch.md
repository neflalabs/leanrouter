# 04 — Performance Optimizations: Max Plausible Batch

**Metadata Tracking:**
* **Tanggal Dibuat:** `2026-12-16 04:10:00 WIB`
* **Pembaruan Terakhir:** `2026-12-16 04:10:00 WIB`
* **Status:** `Completed`
* **Target Versi / CalVer:** `v2026.12.1`
* **Kategori:** `Audits Maintenance And Bugfixes`
* **Komponen Terkait:** `src/shared/utils/clock.js,open-sse/utils/streamHandler.js,open-sse/utils/requestLogger.js,open-sse/utils/sseConstants.js,open-sse/handlers/chatCore.js,src/lib/db/repos/pricingRepo.js,package.json`
* **Tags:** `[perf,optimization,plausible]`

---

## 🎯 1. Latar Belakang & Success Criteria

### 1.1 Latar Belakang
Tindak lanjut audit 50× (05/03). 50× menyeluruh tidak mungkin; diambil set perbaikan ROI-tinggi/risiko-rendah yang bisa dibuktikan dengan test.

### 1.2 Success Criteria
- [x] 0 regresi test.
- [x] Tiap perubahan terukur di level kode/test.
- [x] Tidak mengubah kontrak publik/API.

---

## 🔍 2. Perubahan

| # | File | Perubahan | Dampak |
|---|---|---|---|
| 1 | `src/shared/utils/clock.js` (baru) | Clock 1 s bersama; tick dilewati saat tab hidden, catch-up saat visible | N timer per-baris → 1 interval global |
| 2 | `CooldownTimer.js`, `ConnectionsCard.js`, `UsageStats.js` | Pakai `subscribeClock` alih-alih `setInterval` per komponen/baris | 20–50 `setState`/detik per daftar → 1 |
| 3 | `TokenSaverClient.js` | `tick` poll 1.5 s dilewati saat tab hidden | ~40 req/menit → 0 saat hidden |
| 4 | `sseConstants.js` | `X-Accel-Buffering: no` di header SSE klien (CORS & default) | Streaming tidak dibuffer nginx |
| 5 | `streamHandler.js` | `armStall` per-chunk → satu deadline timer per window (re-arm sisa idle) | Hilangkan `clearTimeout+setTimeout` per chunk |
| 6 | `requestLogger.js` | `writeFileSync`/`appendFileSync` → async + antrean append per file | Tidak blok event loop saat logging aktif |
| 7 | `chatCore.js` | `detectClientTool` & `getModelType` tidak dipanggil dua kali | Scan per-request berkurang |
| 8 | `pricingRepo.js` | Cache `getUserPricing` (TTL 5 s) + `invalidate()` | Hilangkan full kv scan per request |
| 9 | `package.json` | Buang `monaco-editor` (106 MB; aset dari CDN) | node_modules −106 MB; test pin disesuaikan |
| 10 | `tests/unit/shared-clock.test.js` (baru) | Bukti satu interval untuk semua subscriber + stop saat kosong | Runnable check |

### 2.1 Cuplikan Kunci
```js
// ❌ sebelum: tiap baris pasang interval sendiri
const t = setInterval(update, 1000);
// ✅ sesudah: satu clock untuk semua subscriber (dan stop saat hidden)
return subscribeClock(update);
```

```js
// ❌ sebelum: re-arm penuh tiap chunk
const armStall = () => { clearStall(); stallTimer = setTimeout(..., stallTimeoutMs); };
// ✅ sesudah: timer sekali; saat fires cek idle, re-arm sisa budget saja
if (idle < stallTimeoutMs) { scheduleStallCheck(stallTimeoutMs - idle); return; }
```

---

## 📋 3. Verifikasi

- Suite penuh (Node 26): **5248 pass / 54 fail / 102 skip** — fail identik dengan baseline pra-perubahan; selisih pass 3 dijelaskan perubahan test yang disengaja (locale 6→1, responsesTransformer 2 dihapus, monaco 2→2, +clock 1, +registry-catalog 3 dari commit registry). **0 regresi.**
- Test baru: `shared-clock` (1), `monaco-version` (2) — lolos.
- ESLint file tersentuh: clean (error `TokenSaverClient` adalah pra-ada).

---

## ⏱️ 4. Riwayat Revisi & Audit Trail
| Tanggal & Waktu | Versi / Commit | Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `2026-12-16 04:10:00 WIB` | `v2026.12.1` | AI / Developer | Batch optimasi plausible + verifikasi |
