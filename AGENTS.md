# OCGC Frontend Rules

This repository is the **frontend** for OCGC:
- Angular 21 (standalone components, signals, CSS design layers)
- Companion backend repository: `https://github.com/shlokjani1/ocgc_backend.git` (NestJS 11 + TypeORM + PostgreSQL, API prefix `/api`)

## Frontend Theme Rules (Always Apply)

Before creating or editing any UI/component/page in this repo:

1. **Read** `DESIGN_SYSTEM.md` for full layout, tokens, and component patterns.
2. **Default theme:** `sakai-agri` (Forest Emerald + Harvest Amber, Sakai-inspired light shell). Switchable presets in `src/styles/01-tokens.css`: `sakai-agri`, `harvest-slate`, `mandi-dark`.
3. **Use existing CSS design layers** in `src/styles/` (`01-tokens.css`–`05-utilities.css`):
   - Never hardcode hex colors, border radii, or spacing when a CSS variable exists (`--color-primary`, `--surface-card`, `--surface-border`, `--space-*`, `--radius-*`).
   - Reuse layout & component classes: `.layout-wrapper`, `.layout-topbar`, `.layout-sidebar`, `.layout-main`, `.surface-card`, `.kpi-card`, `.quote-strip`, `.toolbar`, `.table-wrap`, `.broker-table`, `.field`, `.input`, `.select`, `.textarea`, `.btn-*`, `.badge-*`, `.empty-state`.
4. **Agri-broker numeric & domain conventions:**
   - Always apply `.tabular-nums` / `.col-num` to prices, weights, quantities, moisture percentages, and totals.
   - Always display unit + grade alongside commodity rates (e.g., `₹2,480 / qtl · Grade A`).
   - Keep color meaning consistent: green (`--market-up` / `.badge-buy`) for gains/bids/verified/settled, red (`--market-down` / `.badge-sell`) for drops/asks/overdue/errors, amber (`--color-accent`) for pending highlights.
5. **Feature architecture (always follow):**
   - Every feature lives in its own folder under `src/app/features/<feature>/` with separate components for each view/responsibility (e.g., list, form, detail), its own models, and its **own dedicated API service** (`services/<feature>.service.ts`):
     ```text
     src/app/
     ├── core/                 # App-wide services (auth, theme, interceptors, guards, API config)
     ├── layout/               # Shell components (topbar, sidebar, quote-strip)
     ├── shared/               # Reusable UI components, pipes, directives used by 2+ features
     └── features/
         └── <feature>/
             ├── models/       # <feature>.model.ts
             ├── services/     # <feature>.service.ts (HTTP calls for this feature only)
             ├── components/   # Separate standalone components (list, form, detail, etc.)
             └── <feature>.routes.ts
     ```
   - Never dump multiple features' API calls into a single shared service (no god `ApiService`).
   - Never inject `HttpClient` directly into components; always go through the feature's service.
   - Keep `app.ts` strictly as the shell/router host; do not put feature screens or business logic directly inside `app.ts`.
