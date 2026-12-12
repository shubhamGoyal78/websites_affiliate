# Review: Fix Pickwise Base44 Platform Dependencies (Pass 2)

## Prior Blockers

### B1 — `go.$productSlug.$program.js`: `context.getBase44()` and `db.entities.*` calls
**RESOLVED.** The route now fetches the product via `fetch(\`${API_BASE}/api/products/${encodeURIComponent(productSlug)}\`)` and increments the click count via `PATCH /api/products/:id/click` on the Express backend. No `context.getBase44()` or `db.entities.*` calls remain.

### B2 — `sitemap[.]xml.js`: `context.getBase44()` and `db.entities.*` calls
**RESOLVED.** The route now calls `fetch` against `/api/products`, `/api/categories`, and `/api/blog-posts` on the Express backend directly. No `context.getBase44()` or `db.entities.*` calls remain. Array responses are handled safely, and errors fall through to an empty-but-valid sitemap.

---

## Verification Checklist

### 1. vite.config.js — no cloudflare() or base44() plugins
**PASS.** Only `tanstackStart` and `react` plugins present.

### 2. src/start.js — no Base44 or error-capture middleware
**PASS.** `createStart(() => ({}))` — no middleware applied.

### 3. src/lib/error-capture.server.js — no cloudflare:workers import
**PASS.** Four no-op exports, no imports.

### 4. No file in src/ imports from base44:document, base44:runtime, @cloudflare/vite-plugin, or cloudflare:workers
**PASS.** Grep across all of `src/` and `vite.config.js` found zero matches for any of these specifiers.

### 5. All changed files are .js or .jsx (no .ts/.tsx except routeTree.gen.ts)
**PASS.** No hand-edited `.ts` or `.tsx` files found under `src/`.

### 6. server/index.js is unchanged
**PASS.** Express + SQLite server is intact, no Base44 references.

### 7. src/lib/server-fns.js API calls to localhost:3001 are unchanged
**PASS.** `API_BASE = 'http://localhost:3001'` and all `fetchAPI` calls are present and unmodified.

---

## Notes (Pre-existing, out of scope)

Admin pages under `src/routes/_authed/admin.*` use the `globalThis.__B44_DB__` inert proxy stub. These pages were non-functional before this change and remain so. This is a pre-existing condition not introduced by the diff under review; the task scope was limited to removing Base44 platform wiring so the public-facing site runs locally without errors, which has been achieved.
