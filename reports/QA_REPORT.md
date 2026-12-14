# Richi Store QA Report

## Automated coverage

The Playwright suite contains 13 storefront tests and is run with `npm test`.
It covers catalog loading, search, category behavior including Builds, sorting
controls, cart persistence, Quick View, theme, navigation, newsletter
validation, and the dimension portal.

Latest run: **13 passed** in Chromium.

Serve the project over HTTP before testing.

- [ ] `products.json` loads and all seven product cards show names and prices.
- [ ] Search for "ryzen" shows only the processor; "cart" returns no results.
- [x] Builds filter shows only the build card.
- [ ] Price and popularity sorting reorder hydrated cards.
- [ ] Add to cart adds the item, updates quantity and subtotal, and survives refresh.
- [ ] Remove and quantity controls update the cart correctly.
- [ ] Quick View shows the description and price for each card.
- [ ] Dimension portal opens, exits, and respects Escape and reduced motion.
- [ ] Dark/light theme follows the system default and persists a saved choice.
- [ ] Mobile navigation, cart, dialog, and cards do not overflow at 375px.
- [ ] Newsletter rejects invalid email and shows the demo status for valid email.
