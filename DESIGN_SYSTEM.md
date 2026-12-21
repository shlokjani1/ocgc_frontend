# OCGC Frontend Design System (Agri-Commodity Broker)

> **Purpose:** Reference guide for developers and AI agents building pages in `ocgc_frontend`. Follow the layered CSS tokens, Sakai-inspired app shell, and broker-specific UI patterns below so every new page looks cohesive and trustworthy.

---

## 1. Visual Direction & Theme Inspiration

**Primary aesthetic:** **Sakai-inspired Agri-Broker Dashboard** — clean, low-clutter white surface cards on a soft neutral ground, slim sticky topbar, collapsible sidebar navigation, crisp rounded corners, hairline borders, and tabular numeric typography for prices, lots, and tonnage.

### Built-in Theme Presets (`src/styles/01-tokens.css`)

Switch themes at runtime by setting `data-theme` on `<html>`:

| Preset | Attribute | Primary | Accent | Best For |
| --- | --- | --- | --- | --- |
| **Sakai Agri** *(default)* | `data-theme="sakai-agri"` | Forest Emerald (`#1b5e3c`) | Harvest Amber (`#c98a1c`) | Default professional farm brokerage & mandi trading portal |
| **Harvest Slate** | `data-theme="harvest-slate"` | Deep Navy Slate (`#1e3a5f`) | Wheat Gold (`#d97706`) | Corporate B2B exporters, institutional agri-buyers, financing |
| **Mandi Pro Dark** | `data-theme="mandi-dark"` | Bright Mint (`#34d399`) | Gold (`#fbbf24`) | High-contrast live trading desk / evening auction sessions |

### Alternative Theme & UI Library Options

If you decide to adopt a full component library alongside these tokens:

1. **PrimeNG — Sakai + Aura / Lara** *(closest match to your request)*: Official Angular Sakai template (`sakai-ng`), rich `p-table` with sorting/filtering/CSV export, dialogs, drawers, and built-in theme switcher. Best choice for rapid CRUD + broker tables.
2. **Angular Material (M3) + Custom Agri Palette**: Rock-solid accessibility and official Angular team support. Slightly denser/more enterprise feel; customize M3 color tokens to Forest Emerald + Harvest Amber.
3. **Tailwind CSS v4 + Spartan UI / PrimeNG Unstyled**: Modern SaaS polish (shadcn-style clean borders, crisp typography). Great if you want both a public marketing storefront (landing page, live crop listings) and an internal broker portal.
4. **CoreUI / Tabler Angular**: Clean, lightweight Bootstrap-inspired admin dashboards with strong KPI widgets and compact data tables for logistics, contracts, and dispatch tracking.
5. **Apache ECharts / Chart.js**: Pair with any theme above for mandi price trend lines, seasonal volume bars, and crop-wise allocation charts.

---

## 2. CSS Design Layer Architecture

All global styles are split into 5 ordered CSS `@layer` files loaded by `src/styles.css`:

```text
src/styles/
├── 01-tokens.css      # Brand colors, surfaces, typography, spacing, radii, shadows, themes
├── 02-base.css        # Reset, body typography, headings, focus rings, .tabular-nums
├── 03-layout.css      # Sakai shell (topbar, sidebar, main), page headers, responsive grids
├── 04-components.css  # .surface-card, .kpi-card, .quote-strip, .btn-*, .badge-*, .broker-table
└── 05-utilities.css   # Flex/gap/text/weight helper classes
```

**Rule:** Never hardcode hex colors, pixel paddings, or border radii in feature components when a token exists in `01-tokens.css`.

---

## 3. Layout Anatomy (Sakai-Inspired Shell)

```text
┌─────────────────────────────────────────────────────────────────┐
│  Topbar (64px sticky) — Brand | Global Search | Theme | Profile │
├──────────────────┬──────────────────────────────────────────────┤
│                  │  Live Commodity Quote Strip (.quote-strip)   │
│  Sidebar (264px) │──────────────────────────────────────────────│
│  collapsible     │  Page Header (.page-header) + Primary CTA    │
│                  │──────────────────────────────────────────────│
│  OVERVIEW        │  KPI Row (.grid-kpi) — 4x .kpi-card          │
│   • Dashboard    │──────────────────────────────────────────────│
│   • Market Rates │  Main Workspace (.grid-desk)                 │
│                  │   ┌───────────────────────┬───────────────┐  │
│  TRADING         │   │  Active Lots / Orders │ Quick RFQ /   │  │
│   • Crop Lots    │   │  (.broker-table)      │ Match Panel   │  │
│   • Inquiries    │   │                       │ (.surface-card│  │
│   • Contracts    │   │                       │               │  │
│                  │   └───────────────────────┴───────────────┘  │
│  PARTIES         │                                              │
│   • Farmers/FPOs │                                              │
│   • Buyers/Mills │                                              │
│                  │                                              │
│  OPERATIONS      │                                              │
│   • Logistics    │                                              │
│   • Settlements  │                                              │
│   • Reports      │                                              │
└──────────────────┴──────────────────────────────────────────────┘
```

**Responsive behavior:**
- `> 1024px`: Fixed sidebar + 2-column trade desk (`.grid-desk`: `2fr 1fr`).
- `841px–1024px`: Fixed sidebar + single-column stacked cards.
- `<= 840px`: Slide-over sidebar (toggle `.is-open`), compact padding, horizontally scrollable `.table-wrap`.

---

## 4. Core Component Tokens & Broker Patterns

| Pattern | Classes to Use | Broker Domain Usage |
| --- | --- | --- |
| Card container | `.surface-card`, `.surface-card-header` | Forms, summaries, detail panels |
| KPI metric card | `.kpi-card`, `.kpi-label`, `.kpi-value`, `.kpi-meta` | Today's Volume (MT), Active Lots, Pending Payments, Commission Earned |
| Live rate strip | `.quote-strip`, `.quote-pill`, `.quote-delta-up`, `.quote-delta-down` | Wheat, Basmati Rice, Soybean, Cotton, Chana spot rates |
| Buttons | `.btn .btn-primary` / `.btn-accent` / `.btn-secondary` / `.btn-danger` / `.btn-ghost` | Create Lot, Place Bid, Approve Contract, Reject |
| Status chips | `.badge .badge-buy` / `.badge-sell` / `.badge-warning` / `.badge-info` / `.badge-neutral` | Buy/Sell side, Quality Verified, Pending Dispatch, Settled |
| Filter bar | `.toolbar` | Search crop, filter by mandi/grade/state, date range |
| Data table | `.table-wrap` > `.broker-table` (use `.col-num` for numbers) | Commodity listings, RFQs, trades, invoices |
| Forms | `.field`, `.field-label`, `.input`, `.select`, `.textarea` | Create lot, buyer inquiry, freight entry |
| Empty state | `.empty-state` | No lots matching filter, no pending settlements |

### Key Broker UX Rules
1. **Always use `.tabular-nums` / `.col-num`** for prices (`₹/quintal` or `$/MT`), weights, percentages, and totals so columns align vertically.
2. **Always show unit + grade** next to prices (e.g., `₹2,480 / qtl · Grade A · Moisture 11.5%`).
3. **Color discipline:** Use green (`--market-up` / `.badge-buy`) strictly for positive deltas, bids, verified/settled states; red (`--market-down` / `.badge-sell`) for drops, asks, rejections, overdue payments; amber (`--color-accent`) for pending actions and highlights.
4. **Trust cues:** Show party verification badge, mandi/location, moisture/quality specs, and contract ID clearly on every lot and trade row.

---

## 5. Recommended Angular Feature Structure

Each feature MUST be isolated with its own separate components and dedicated API service (never combine unrelated features into one component or one giant `ApiService`):

```text
src/app/
├── core/                  # Auth, interceptors, guards, theme service, API config
├── layout/                # AppShell, Topbar, Sidebar, QuoteStrip
├── shared/                # Reusable StatusBadge, KpiCard, DataTable, ConfirmModal
└── features/
    └── <feature>/         # dashboard, market-rates, lots, inquiries, contracts, parties, logistics, settlements
        ├── models/        # <feature>.model.ts (interfaces/DTOs)
        ├── services/      # <feature>.service.ts (all API calls for this feature only)
        ├── components/    # Separate standalone components (list, form, detail, etc.)
        └── <feature>.routes.ts
```

- Components call only their feature's service (never `HttpClient` directly).
- Place UI components/pipes/helpers reused by 2+ features inside `shared/` or `core/`.

---

## 6. AI Prompting Reference (Copy/Paste)

When asking an AI to build any new screen in `ocgc_frontend`, include:

> "Follow `ocgc_frontend/DESIGN_SYSTEM.md` and use the CSS design layers in `src/styles/` (`01-tokens.css` to `05-utilities.css`). Use the Sakai-inspired layout classes (`.layout-wrapper`, `.surface-card`, `.kpi-card`, `.broker-table`, `.toolbar`, `.badge-*`, `.btn-*`), CSS variables instead of hardcoded colors, and `.tabular-nums` / `.col-num` for all prices, weights, and totals."
