# leanrouter

A local AI routing gateway + dashboard, built for **leanness**: one OpenAI-compatible
endpoint that fans out to 40+ providers, with less code, less weight, and no surprises.

`leanrouter` is a display rebrand of [9Router](https://github.com/decolua/9router).
The lineage matters — see [Why leanrouter](#why-leanrouter). Package names, data paths,
and public URLs still use the upstream `9router` identifiers on purpose (compatibility).

---

## Why leanrouter

Routing gateways tend to grow fat: every provider gets a module, every feature a folder,
every refactor a leftover. That fat is not free — it costs review time, install size,
cold start, and trust. leanrouter exists to prove a router can do the same job while
staying small, honest, and measurable.

**1. Fat was found and removed, with numbers.**
A measured audit (not vibes) found the codebase carrying dead modules and duplicated
structure:

| Metric | Before | After |
|---|---|---|
| JS LOC (`src` + `open-sse` + `cli`) | 195 034 | 188 487 |
| Files | 1 160 | 1 036 |
| Dead modules | 1 841 LOC | 0 |
| Provider registry files | 155 | 45 |

- **14 dead modules deleted** (unreferenced handlers, shims, and duplicate logic such as
  a second combo implementation). Proven via an import graph, not grep — it deliberately
  spares files that are *spawned* by path or run by npm (`updater.js`, `postinstall.js`, …).
- **110 data-only provider registry files collapsed** into one editable data module
  (`open-sse/config/provider-entries.js`). The output (`PROVIDERS`, `PROVIDER_MODELS`,
  `PROVIDER_OAUTH`, `PROVIDER_MEDIA`) is **byte-identical** — verified by hash, not by eye.

**2. It stays lean because there is a gate.**
`scripts/fat-budget.mjs` reports LOC, structural duplication, and dead code, and fails
when they regress past `scripts/fat-budget.baseline.json`. Growth needs a reason.

**3. It is honest about speed.**
A swarm audit asked: *can this be 50× faster?* The answer was **no** — end-to-end latency
is dominated by upstream inference and the Node/Next runtime, while local overhead is
sub-millisecond. What *is* real: 2–5× proxy overhead headroom, 10–40× fewer dashboard
polls/ticks, and 50×-class wins only in isolated pathologies (whole-DB fallback writes,
per-row timers, sync per-chunk logging). leanrouter ships the wins that are provable and
refuses to claim the ones that are not.

**4. It ships less by default.**
Display language is English + Indonesian only; promo strings and third-party app links
were removed; a 106 MB unused editor dependency was dropped (the editor loads from CDN).
The dashboard's per-row timers now share one clock.

The point is not "fewer features". It is that every line earns its place, and every claim
comes with a measurement you can re-run.

---

## What it does

- one OpenAI-compatible surface (`/v1/*`) for CLI tools and SDKs
- request/response translation across provider formats (OpenAI as the pivot; direct
  routes for fragile pairs)
- model-combo fallback and multi-account fallback per provider
- OAuth + API-key credential management with token refresh
- usage/cost tracking, request logging, optional cloud sync

---

## Quick start

Requirements: Node ≥ 20.18.1.

**Run from source:**

```bash
cp .env.example .env
npm install
PORT=20127 HOST=0.0.0.0 npm run dev      # dev (Turbopack); port/host remappable
```

Dashboard: `http://localhost:20127/dashboard` — API: `http://localhost:20127/v1`.

The default dashboard password is `123456` **and must be changed** (the app blocks
remote access until you do). Set `INITIAL_PASSWORD`, `JWT_SECRET`, `API_KEY_SECRET`,
and `MACHINE_ID_SALT` in `.env` for anything beyond localhost.

**Production:**

```bash
npm run build
PORT=20128 HOSTNAME=0.0.0.0 npm run start   # custom-server: stamps peer IP, strips XFF
```

**Tests** (independent package under `tests/`):

```bash
cd tests && npm install && npx vitest run
```

The suite is not expected to be all-green on a plain checkout (some tests need
credentials or live providers); judge changes against the committed baseline, not a raw run.

---

## Repository layout

```
src/          Next.js app: dashboard UI + management & compatibility APIs
open-sse/     provider-agnostic routing engine (translators, executors, RTK)
cli/          separate npm launcher package (own version, publishes as `9router`)
apps/gitbook/ standalone docs site (own Next.js app)
docs/         architecture notes, images, translated READMEs
scripts/      build helpers + the leanness gate (fat-budget.mjs)
public/       static assets (provider icons, i18n literals)
tests/        vitest suite (independent package)
```

Architecture detail lives in `docs/ARCHITECTURE.md`; engine conventions in
`open-sse/AGENTS.md`.

---

## License

MIT. leanrouter keeps the upstream 9Router license and attribution.
