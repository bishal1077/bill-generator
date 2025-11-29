<!-- .github/copilot-instructions.md for bill-generator -->
# Bill Generator — Copilot Instructions

Purpose: help an AI coding assistant be immediately productive in this small frontend-only bill generator.

- **Big picture:** This is a client-side static app (no server) made of two pages:
  - `index.html` + `script.js`: the bill entry UI and printing flow.
  - `admin.html` + `admin.js`: simple admin UI to maintain a product `catalog` stored in `localStorage`.

- **Persistent storage & keys:** data flows entirely through `localStorage` using explicit keys:
  - Catalog: `bill_catalog_v1` (array of { code, name, unitPrice }) — see `admin.js` and `script.js`.
  - Bill items: `bill_items_v1` (array of items with `id`, `code`, `name`, `unitPrice`, `qty`) — `script.js`.
  - Tax: `bill_tax_v1` (a number) — `script.js`.
  - UI theme: `ui_theme` (`dark`|`light`) — toggled in both `admin.js` and `script.js`.
  - Admin credentials/session: `admin_creds_v1` (stored hashed) and `admin_session_v1` — `admin.js`.

- **Authentication & security pattern:** authentication is client-side only.
  - Passwords are hashed with `crypto.subtle.digest('SHA-256', ...)` before saving (see `hash()` in `admin.js`).
  - Session data is stored in `admin_session_v1`. There is no backend — changes are local to the browser.

- **Coding patterns to follow:**
  - Files use small IIFEs (immediately-invoked function expressions) that operate on DOM elements by `id`.
  - Data operations use small helper functions: `load()` / `save()` for a storage key, `upsert`/`update`/`remove` semantics.
  - UI rendering is procedural: `render()` reads from storage and re-creates table rows (`rowsEl.innerHTML = ''` + append).
  - Element IDs are the source of truth; prefer using existing IDs/classes (e.g., `#rows`, `#addForm`, `#code`).

- **Conventions & idioms:**
  - LocalStorage keys include a `_v1` suffix — preserve that pattern when adding new keys.
  - Theme is applied by setting `document.body.dataset.theme` to `light` or `dark` and CSS reads `body[data-theme]`.
  - Numeric values are clamped and formatted with helper functions (`clamp`, `money`) in `script.js`.
  - When adding a new feature that persists state, implement `loadX()` / `saveX()` helpers mirroring existing files.

- **Examples (copyable patterns):**
  - Read catalog: `const c = JSON.parse(localStorage.getItem('bill_catalog_v1')||'[]')`
  - Upsert catalog entry: find by `code`, replace or push, then `localStorage.setItem('bill_catalog_v1', JSON.stringify(c))`.
  - Add bill item: use `crypto.randomUUID()` for `id` (see `addItem` in `script.js`).

- **Debugging / developer workflow:**
  - No build step — open `index.html` or `admin.html` directly in a browser.
  - Use the browser DevTools Console and Application → Local Storage to inspect or clear keys.
  - To reset state during development, remove keys used by the app (e.g. run in console):
    - `localStorage.removeItem('bill_catalog_v1'); localStorage.removeItem('bill_items_v1'); localStorage.removeItem('bill_tax_v1');`
  - To test login flow: in `admin.html` either set credentials via the setup form or remove `admin_creds_v1` to trigger setup.

- **When editing JS files follow these rules:**
  - Keep changes localized in the IIFE; avoid introducing global variables.
  - Preserve existing `id`/`class` names used by the DOM unless HTML is changed alongside.
  - Reuse existing storage key naming and helper function shapes (`load`/`save` and `render`).

- **What not to do (project-specific):**
  - Do not add server-side expectations — the app is intentionally client-only.
  - Do not change the storage key names without migration code (preserve `_v1` semantics).

If anything in these notes is unclear, or you want a different level of detail (e.g., an architecture diagram or automated tests), tell me which area to expand.
