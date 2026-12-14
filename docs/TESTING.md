# Testing Guide

## Automated Testing

The repository uses Playwright. Install dependencies and Chromium once, then
run:

```powershell
npm install
npx playwright install chromium
npm test
```

`npm test` starts `tests/server.cjs`, serves `richi.html` at `/`, and exposes
`products.json` to the page. The suite covers catalog hydration,
search, category behavior including Builds, sorting controls, cart persistence,
Quick View, theme, navigation, newsletter validation, and the dimension portal.

## Manual Testing

Use a static HTTP server and follow [reports/QA_REPORT.md](../reports/QA_REPORT.md)
for responsive and visual checks that are not covered by automation.

## Minimum Test Matrix

| Viewport | Purpose |
|---|---|
| 375 px | Mobile layout |
| 768 px | Tablet layout |
| 1280 px | Desktop layout |

## Required Manual Tests

### Catalog

1. Open the storefront over HTTP.
2. Confirm `/products.json` is accessible.
3. Confirm all seven cards are hydrated.
4. Confirm names, descriptions, currencies, and prices are correct.
5. Confirm loading failure shows a visible status message.

### Search

- `ryzen` shows only the processor.
- `cart` shows no cards.
- `quick` shows no cards.
- `details` shows no cards.
- Clearing search restores the active category view.

### Categories

Test:

- All categories
- Processors
- Graphics cards
- Motherboards
- Memory
- Storage
- Gear
- Builds

### Sorting

Test:

- Featured
- Price low to high
- Price high to low
- Popularity

Sorting should not remain interactive inside the dimension realm unless the
realm behavior is intentionally implemented.

### Cart

Test add, increase, decrease, remove, currency, subtotal, and refresh behavior.
After refresh, the cart should revalidate IDs and prices against
`products.json`.

### Quick View

Test open, close button, Escape, backdrop behavior, description, price, and
focus return.

### Theme

Test:

- System fallback
- Manual light toggle
- Manual dark toggle
- Refresh persistence
- Local storage blocked gracefully

### Newsletter

Reject a blank or malformed email. A valid address should show only the demo
status and must not claim that a server subscribed the user.

## Browser Console

There should be no:

- Fetch errors
- JavaScript exceptions
- Missing element errors
- Invalid currency errors
- Resource 404s
