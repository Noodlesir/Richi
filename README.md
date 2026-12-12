# Richi

Responsive storefront starter for PC components and accessories, built with
plain HTML (`richi.html`), CSS (`richi.css`), JavaScript (`richi.js`), and
JSON catalog data (`products.json`). Uses zero external runtime dependencies.

## Project structure

- `richi.html` — Semantic storefront page with announcement bar, header/search,
  hero, catalog grid, dimensional component realm, promo/benefits sections,
  newsletter form, footer, quick-view `<dialog>`, cart drawer, and portal
  overlay.
- `richi.css` — Dark/light theme styles (`body.light`), responsive breakpoints,
  3D dimensional portal vortex and suction animations, component realm layout,
  and `prefers-reduced-motion` support.
- `richi.js` — Deferred vanilla JavaScript for async `products.json` hydration,
  inline SVG hardware artwork generation, dimensional portal transitions,
  search/category filtering, sorting, quick view, cart drawer, theme
  persistence, mobile navigation, and newsletter validation.
- `products.json` — Seven starter catalog records (`RICHI-CPU-001` through
  `RICHI-BUILD-001`) with category, name, description, USD price, and
  popularity score.
- `DEVELOPMENT_PLAN.md` — Current project status, known implementation gaps, and
  pre-launch roadmap.
- `reports/CODE_REVIEW.md` & `reports/QA_REPORT.md` — Current code review and
  QA verification reports.

## Current features

- **Async catalog hydration (`products.json`)**: When served over HTTP(S),
  `richi.js` fetches `products.json` and populates the seven catalog cards with
  product titles, descriptions, USD prices, and popularity values, enabling
  **Add to cart** and **Sort** options (`Price: Low to High`,
  `Price: High to Low`, `Popularity`). If `products.json` cannot be loaded
  (for example, when opened directly via `file://`), cards stay safely in their
  disabled placeholder state.
- **Dimensional component portal & hardware visuals**: All seven catalog cards
  render custom inline SVG hardware artwork. Selecting a specific category
  filter (`Processors`, `Graphics cards`, `Motherboards`, `Memory`, `Storage`,
  `Gear`) or clicking a category card launches a 3D portal vortex sequence
  (`#dimension-portal`) that opens into `#dimension-realm`, a visual showcase
  filled with category-specific component cards (including AMD and Intel
  processor visuals), `Replay portal warp`, `All categories` exit, search
  filtering, and `prefers-reduced-motion` fallback.
- **Storefront controls**: Responsive layout, mobile navigation drawer,
  persistent dark/light theme toggle (`localStorage`), catalog text search,
  Quick View `<dialog>` with SVG hardware preview, accessible cart drawer with
  quantity/removal and currency validation, and client-side newsletter email
  validation.

## Before launch

- Serve the site over HTTP(S) during verification so `fetch("products.json")`
  succeeds.
- Finish styling hydrated `.product-price` and enabled `.btn-card:not(:disabled)`
  states in `richi.css`, and pass hydrated details into main-card Quick View.
- Connect real checkout, inventory, delivery, returns, payment, support, and
  newsletter backend services before launch.
- Complete live browser QA across desktop and mobile viewports. See
  `DEVELOPMENT_PLAN.md`, `reports/CODE_REVIEW.md`, and `reports/QA_REPORT.md`
  for details.
