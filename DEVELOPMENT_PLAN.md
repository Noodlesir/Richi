# Richi Store: Current Status and Next Steps

## Current project status

The storefront consists of `richi.html` (259 lines), `richi.css` (2,490 lines),
`richi.js` (1,114 lines, loaded with `defer`), and `products.json` (7 catalog
records). The unused `three.js` file has been removed.

### Implemented functionality

- **Catalog hydration (`products.json` + `richi.js`)**: `loadProductData()`
  fetches `products.json` (`{ cache: "no-store" }`) and hydrates the seven
  `.product-card` elements in `richi.html` by index (`RICHI-CPU-001`,
  `RICHI-GPU-001`, `RICHI-MOB-001`, `RICHI-RAM-001`, `RICHI-SSD-001`,
  `RICHI-GEAR-001`, `RICHI-BUILD-001`). Valid records populate card titles,
  descriptions, formatted USD prices, and dataset attributes (`productId`,
  `price`, `currency`, `popularity`), enabling `.btn-card` ("Add to cart") and
  the `#sort-select` options (`price-low`, `price-high`, `popularity`). When
  `fetch` fails (such as opening `richi.html` directly over `file://`), the
  page safely keeps its placeholder copy and disabled purchase/sort controls.
- **Dimensional portal & custom hardware SVG visuals**: `richi.js` generates 18
  inline SVG hardware templates via `DOMParser` (`svgMarkupForVariant()` and
  `DIMENSION_CONFIG`) for the catalog card thumbnails and for six interactive
  component dimensions (`processors`, `graphics-cards`, `motherboards`,
  `memory`, `storage`, `gear`). Clicking a category filter or card triggers the
  3D portal vortex & suction animation (`#dimension-portal`) before landing in
  `#dimension-realm`, with floating background hardware silhouettes, `Replay
  portal warp`, `All categories` exit, `Escape` skip/close, and
  `prefers-reduced-motion` bypass.
- **Storefront UI & accessibility**: Search filtering (across both
  `#products-grid` and active `#dimension-realm` cards), category filters,
  price/popularity sorting, Quick View `<dialog>` (`#quick-view-dialog`),
  accessible cart drawer (`#cart-panel`) with quantity/remove/currency checks,
  persistent dark/light theme toggle (`richi-theme` in `localStorage`),
  dismissible announcement bar, mobile navigation drawer, and client-side
  newsletter validation are implemented.

### Known gaps in the current codebase

1. **Hydrated price and button styles in `richi.css`**: `applyProductData()`
   changes `.price-pending` to `.product-price`, but `richi.css` only defines
   `.price-pending` (`grid-column: 1 / -1` and muted typography) and sets
   `cursor: not-allowed` and muted colors on `.btn-card` unconditionally
   without an enabled `.btn-card:not(:disabled)` state.
2. **Main-card Quick View details**: Clicking `.quick-view-btn` on a main
   catalog card calls `openQuickViewWithVisual(title, category, variant)`
   without passing the hydrated `.product-detail` or price, so the modal still
   displays the fallback `"Verified product information is not available yet.
   Details coming soon."` text even when `products.json` has loaded.
3. **Static 7-card coupling & showcase-only dimension cards**:
   `applyProductData()` maps `products.json` entries to existing `.product-card`
   nodes by array index, limiting the main grid to seven cards unless cards are
   rendered dynamically. Items inside `#dimension-realm` (`DIMENSION_CONFIG`) are
   visual showcases without `products.json` SKUs, prices, or cart buttons.
4. **Demo/placeholder store services**: Checkout, delivery, payment methods,
   returns, technical support, and newsletter subscription remain unconfigured
   placeholders/demos.
5. **Browser QA pending**: Live HTTP-served browser execution and visual
   inspection have not yet been run because Node.js and browser automation tools
   were unavailable in the test environment (see `reports/QA_REPORT.md`).

## Remaining steps before launch

1. **Polish hydrated card UI and Quick View parity.** Add `.product-price`
   and `.btn-card:not(:disabled)` styles in `richi.css`, and forward hydrated
   description/price into `openQuickViewWithVisual()`.
2. **Scale catalog rendering.** Replace index-based hydration of seven static
   cards with dynamic card rendering if more SKUs are added to `products.json`,
   and decide whether `#dimension-realm` components should link to purchasable
   items.
3. **Connect commerce and store information.** Integrate real checkout and
   confirm inventory, delivery, returns, payment, and support details before
   publishing them.
4. **Connect newsletter sign-up.** Wire `#newsletter-form` to a real
   mailing-list endpoint instead of the local demo response.
5. **Run full HTTP + browser verification.** Serve the site over HTTP(S), verify
   `products.json` loading, sorting, cart drawer flows, dimensional portal
   animations, responsive overflow (desktop, tablet, mobile), dark/light themes,
   keyboard focus, and zero browser-console errors.

## Reusable prompt: improve the CSS to match this project

> Review `richi.html`, `richi.css`, `richi.js`, and `products.json` before
> making changes. Improve `richi.css` to match the current Richi storefront
> markup and hydrated product states. Fix misaligned text, uneven spacing,
> missing hydrated `.product-price` and enabled `.btn-card:not(:disabled)`
> styling, inconsistent card sizes, awkward wrapping, overflow, and responsive
> layout issues on phone, tablet, and desktop sizes.
>
> Style the real elements, including `.container`, `.announcement-bar`,
> `.site-header`, `.header-container`, `.main-nav`, `.header-actions`,
> `.mobile-nav-container`, `.category-filters`, `.hero-section`, `.hero-content`,
> `.products-grid`, `.product-card`, `.product-price`, `.btn-card`,
> `.dimension-portal-overlay`, `.dimension-realm`, `.dimension-gallery`,
> `.dimension-card`, `.promo-banner`, `.benefits-grid`, `.newsletter-section`,
> `.site-footer`, `.cart-panel`, and `.quick-view-dialog`. Confirm selectors
> exist before introducing new ones.
>
> Keep Richi's dark navy/charcoal, cyan/blue, and white visual direction, plus
> category portal accents. Use consistent spacing, readable type, aligned
> responsive grids, subtle shadows, visible `:focus-visible` indicators,
> sufficient contrast, and `prefers-reduced-motion` support. Keep the existing
> `body.light` theme convention and avoid external frameworks.
