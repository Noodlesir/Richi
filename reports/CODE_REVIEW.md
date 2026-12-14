# Richi Store Code Review

## Scope

Reviewed the storefront markup and behavior, catalog data, npm and Playwright
configuration, tests, documentation, and deployment files.

## Resolved findings

- The Builds filter now selects `build` and shows only the build card. Builds
  intentionally has no component dimension; other configured categories retain
  their portal behavior.
- `npm test` runs the 13-test Chromium Playwright suite through a local Node
  test server. The config defines a base URL, browser project, retries,
  reporters, and server lifecycle.
- Existing Playwright assertions match current behavior, including visible-card
  selectors, Quick View interaction, newsletter validation, and the Builds
  regression.
- Documentation describes the current npm scripts, lockfile, test server, and
  automated test workflow.

## Positive observations

- Product data is matched by category instead of array position.
- Search uses product fields rather than button or placeholder text.
- Cart persistence stores product IDs and quantities, then revalidates catalog
  data.
- Dynamic text is rendered with DOM APIs and `textContent`.
- Admin limitations are disclosed, and Vercel configuration excludes the demo
  admin files.

## Remaining concerns

- Checkout, payment processing, inventory, customer accounts, and newsletter
  subscription are intentionally not implemented.
- The static admin password is visible in client-side code; the admin page is
  a demo and must not be treated as authentication.
- Responsive visual QA and deployment verification remain pre-launch tasks.

## Verification

Latest command: `npm test` — **13 passed** in Chromium.

The project is suitable as a static demo storefront with its placeholder
commerce services clearly labeled.
