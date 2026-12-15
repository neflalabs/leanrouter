# leanrouter — Project Brief

**Metadata:**
* **Tanggal Dibuat:** `2026-12-16 03:12:00 WIB`
* **Pembaruan Terakhir:** `2026-12-16 03:12:00 WIB`
* **Kategori:** `Quick Reference / Operational Runbook`
* **Tags:** `[brief,architecture,runbook]`

---

**Proyek:** leanrouter (fork/rebrand display dari 9Router)
**Repo:** `/home/nefla/development/leanrouter`
**Dirilis sebagai:** `9router-app` v0.6.3 (root) + `9router` v0.6.3 (cli, npm)
**Stack:** Next.js 16 (App Router, JS murni ESM — tanpa TypeScript), React 19, Tailwind 4, SQLite berlapis, Node ≥20.18.1

## Apa ini

Gateway AI routing lokal + dashboard. Satu endpoint OpenAI-compatible (`/v1/*`) yang me-route trafik ke 40+ provider upstream dengan:

- translasi format request/response (pivot via OpenAI; direct-route untuk pasangan rapuh)
- fallback combo (multi-model) dan multi-akun per provider
- manajemen kredensial OAuth/API-key + refresh token
- tracking usage/biaya + request log
- opsional cloud sync

## Arsitektur (ringkas)

```
client → src/app/api/v1/*
       → src/sse/handlers/chat.js        (glue app-side: parse, combo, pilih akun)
       → open-sse/handlers/chatCore.js   (deteksi format, translate, dispatch executor)
       → open-sse/executors/*            (per-provider; default.js = OpenAI-compatible)
       → open-sse/translator/*           (format client ↔ provider)
       → SSE balik ke client
```

- `src/` — app Next.js (dashboard + API management + compat API).
- `open-sse/` — engine provider-agnostic (juga bisa dipakai standalone). Baca `open-sse/AGENTS.md` sebelum mengedit area ini.
- `cli/` — paket npm terpisah (launcher + tray). Versi independen dari root.
- `tests/` — paket ESM independen (vitest), tidak terikat `npm test` root.

## Persistence

- State: SQLite di `src/lib/db/` — rantai driver `bun:sqlite → better-sqlite3 → node:sqlite → sql.js`. `src/lib/localDb.js` hanya shim kompatibilitas.
- Lokasi DB via `DATA_DIR` bila diset, selain itu `~/.9router/`. Usage/log tetap di `~/.9router/usage.json` + `log.txt` (tidak ikut `DATA_DIR`).
- `docs/ARCHITECTURE.md` masih menyebut `db.json` — **stale**.

## Konvensi yang dijaga

- Plain JS (ESM). Alias `@/*` → `src/*`.
- `custom-server.js` menstempel IP dari socket TCP dan membuang `X-Forwarded-For` client; forwarding header hanya dipercaya dari proxy loopback. **Jangan longgarkan.**
- Translators self-register via side-effect import — file baru wajib diimpor di `open-sse/translator/index.js`.
- RTK (`open-sse/rtk/`) fail-open: tak boleh throw keluar.
- `providers/registry/index.js` kini gabungan data + modul kode (lihat task 02/01).

## Env kritis

`JWT_SECRET`, `INITIAL_PASSWORD` (default `123456` — wajib diganti), `API_KEY_SECRET`, `MACHINE_ID_SALT`, `DATA_DIR`, `PORT`, `HOST`.

## Cara jalan

```bash
export PATH=$HOME/.local/opt/node26/bin:$PATH   # host ini tak punya node sistem
npm install
PORT=20127 HOST=0.0.0.0 npm run dev           # dev (Turbopack), remap via PORT/HOST
npm run build && npm run start                # produksi (custom-server, IP-stamping aktif)
cd tests && npm install && npx vitest run     # test (suite TIDAK hijau penuh by design)
```

## Status sesi lean (2026-12-16)

| Area | Hasil |
|---|---|
| Dead code | 14 modul dihapus, gate `scripts/fat-budget.mjs` (dead = 0) |
| Registry | 110 file data → `open-sse/config/provider-entries.js`; output byte-identik (hash) |
| UI promo | Donate / 9English / 9Remote dihapus |
| Brand | Tampilan kini "leanrouter"; kontrak publik tetap 9Router |
| Locale | Hanya EN + ID |
| Dev | Port/host remappable; LAN via `NEXT_DEV_ORIGINS` |
| Verifikasi | Suite 5252 pass / 54 fail (0 regresi vs HEAD), build produksi hijau, standalone melayani 999 model |

Detail per pekerjaan ada di task-folder masing-masing.
