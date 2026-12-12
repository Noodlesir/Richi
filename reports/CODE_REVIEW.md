# Richi Project Review

## Executive summary

The workspace contains two copies of the storefront: the top-level project and
`Richi/`. Their reviewed source files are byte-for-byte identical. The inner
copy is a separate Git checkout of the same GitHub repository. The outer
repository tracks `Richi` as a gitlink (submodule), but has no `.gitmodules`
file. This is the primary reason Git reports a change to `Richi` instead of
ordinary file changes and why submodule commands fail.

The storefront also has confirmed defects in filtering/sorting, Quick View, and
cart totals. No source files were changed as part of this review.

## Areas reviewed

- Repository status, index, history, remotes, and nested Git metadata.
- `README.md`, `DEVELOPMENT_PLAN.md`, `richi.html`, `admin.html`,
  `richi.js`, `richi.css`, and `products.json`.
- Compared the top-level project files with their counterparts in `Richi/`.

## Findings

### Medium — Nested repository is an unmapped submodule

The outer index records `Richi` as mode `160000` at commit `225bc15`, while the
inner checkout is at `fdbfc77`. There is no `.gitmodules` file, and
`git submodule status` fails with `fatal: no submodule mapping found in
.gitmodules for path 'Richi'`. The inner checkout is clean and its `main`
branch is up to date with `origin/main`; the outer checkout reports
`M Richi`.

This explains why the commit UI can show no ordinary source-file changes in one
copy while the other reports a changed `Richi` entry. The repository history
also has two copies of the same project files. Decide whether `Richi/` is
intended to be a real submodule or an accidental nested clone before staging
or removing it. Do not commit the gitlink update blindly: it would only record
a pointer, not a second set of source changes.

### Medium — Storefront search, category filters, and sorting do not affect output

In `richi.js:185-205`, `applyFilters()` computes a filtered and sorted array,
but never uses it. It calls `renderProductCards()`, which iterates over the
unfiltered `storefrontState.products` array (`richi.js:121`). As a result,
search, category selection, and sort changes redraw the same catalog.

Pass the filtered/sorted products to the renderer or render the computed
results directly.

### Medium — Product grid styles are not applied

The stylesheet targets `.products-grid` (`richi.css:190`), but the storefront
container in `richi.html:58` has only the `container` class and
`products-grid` ID. The grid layout rule therefore never applies, so product
cards do not render in the intended responsive grid.

Add the matching class or update the selector, then verify the desktop and
mobile layouts.

### Medium — Quick View cannot find its content container

`richi.html:63-66` defines a `.quick-view-content` element without the
`quick-view-content` ID. `openQuickView()` and `closeModal()` look up
`#quick-view-content` (`richi.js:357-395`) and return without displaying or
closing content when it is absent. The markup also defines separate
`quick-view-image` and `quick-view-details` targets that the JavaScript does
not use.

Align the HTML container IDs and the JavaScript selectors, then verify open,
close, backdrop, and keyboard behavior.

### Low — Cart total is never recalculated

`calculateCartTotal()` is defined at `richi.js:309`, but has no call sites.
Cart rendering and quantity changes update the item list and count, but not
the total shown in the cart panel, which stays at `$0.00`.

Recalculate the total whenever cart contents or quantities change.

### Low — Popularity badge is rendered twice per product

`richi.js:143` and `richi.js:153` insert the same absolutely positioned badge
into each product card. Products with popularity therefore show duplicate
badges in the same position.

## Positive observations

- The README accurately warns that the admin password is client-side only and
  that product edits are local to the browser.
- The project documents how to serve the static files over HTTP and explains
  that the admin page does not write directly to `products.json`.
- Product names and descriptions are escaped before insertion in several
  rendered UI locations.

## Remaining concerns

- No automated test suite or package manifest was present in the reviewed
  project files; behaviors above were confirmed by source inspection rather
  than browser-based tests.
- The exact commit error message was not provided, so the repository state
  explains the likely confusion but cannot identify a separate authentication
  or network failure.
- The duplicate folder should not be deleted or merged until the intended
  repository layout is confirmed.

## Conclusion

The inner checkout already has no uncommitted changes and is synchronized with
`origin/main`. The outer checkout has a changed nested gitlink and an invalid
submodule configuration. First choose one project root and decide whether
`Richi/` is meant to be a submodule; then commit from that repository. The
application defects listed above are independent of Git and should be fixed
separately.
