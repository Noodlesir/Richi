# Development Guide

## Source Files

- [richi.html](../richi.html): storefront markup
- [richi.css](../richi.css): storefront styles
- [richi.js](../richi.js): storefront behavior
- [products.json](../products.json): static catalog
- [admin.html](../admin.html): demo admin markup
- [admin.css](../admin.css): demo admin styles
- [admin.js](../admin.js): demo admin behavior

## Coding Conventions

- Preserve the existing vanilla HTML/CSS/JavaScript structure unless a
  framework is intentionally introduced.
- Use `createElement()` and `textContent` for dynamic text rather than
  `innerHTML`.
- Keep product IDs, categories, currencies, and popularity values consistent
  with `products.json`.
- Use `try/catch` around browser storage operations.
- Keep accessible names and status regions synchronized with UI changes.
- Avoid hiding unrelated functionality while fixing defects.

## Local Development

Serve the repository over HTTP. Edit source files, reload the browser, and
verify `/products.json`.

Browser cache can be controlled by the request cache setting and browser
refresh tools.

## Git Workflow

Before committing:

```powershell
git --no-pager diff --check
git --no-pager status
git --no-pager diff --stat
```

Do not commit:

- `node_modules/`
- `.DS_Store`
- `desktop.ini`
- Local environment secrets
- Generated test output

## Nested Repository

A nested [Richi/](../Richi/) directory exists. It contains another copy of
project files. Before deleting or modifying it, inspect:

```powershell
git -C Richi status
git -C Richi branch --show-current
git --no-pager diff -- Richi
```

Choose one source location and remove or convert the duplicate consistently.
