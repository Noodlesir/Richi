# Architecture Overview

## System Overview

Richi is a static client-side storefront. The deployed assets are:

- HTML markup
- CSS styles
- JavaScript modules in a single deferred storefront script
- JSON product data
- Static demo admin assets

There is no application server or database in the current repository.

## Components

```mermaid
flowchart LR
  Browser --> HTML[richi.html]
  Browser --> CSS[richi.css]
  Browser --> JS[richi.js]
  JS --> JSON[products.json]
  JS --> LS[(Browser localStorage)]
  Admin[admin.html] --> AdminJS[admin.js]
  AdminJS --> LS
```

## Storefront Data Flow

1. `richi.html` renders placeholder card markup.
2. `richi.js` fetches `products.json`.
3. `applyProductData()` matches products to category cards.
4. Hydrated cards receive names, descriptions, prices, popularity, currency,
   and product IDs.
5. Cart operations use browser state and revalidate against product data.
6. Theme and cart settings use browser `localStorage`.

## Admin Data Flow

1. The admin password is checked in browser JavaScript.
2. `admin.js` loads `products.json`.
3. Catalog edits are saved in `localStorage`.
4. Export creates a downloaded `products.json` file.
5. A developer must replace the repository JSON manually.

Admin edits never modify the deployed storefront JSON and never synchronize
between browsers.

## Architectural Limitations

- There is no server-side authorization.
- There is no database.
- Checkout is not connected.
- Inventory is not enforced.
- Newsletter signup is not connected.
- Mixed deployments must explicitly handle `/richi.html` routing.
- Static JSON is publicly readable and manually updated.
