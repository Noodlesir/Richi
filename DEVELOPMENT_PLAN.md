# Richi Storefront - Admin Dashboard Development Plan

## Overview

This document outlines the development plan for implementing a **hidden, owner-only Admin Dashboard** for the Richi storefront. The dashboard enables store owners to add products, set/update prices, and remove products directly from the web UI without editing code.

---

## 1. Architecture

### 1.1 Zero Public Exposure
- **No visible admin links/buttons** in public storefront (header, navigation, hero, footer)
- **Separate entry point**: `/admin` route for dashboard access
- **Server-side authentication gatekeeping** - only serve admin UI to authenticated users

### 1.2 Backend API Layer (Node.js/Express)
```
├── GET    /api/products          # List all products (public)
├── POST   /api/auth/login        # Owner login
├── GET    /api/auth/session      # Check session status
├── POST   /api/auth/logout       # Logout owner
├── POST   /api/products          # Add new product (auth required)
├── PATCH  /api/products/:id      # Update product (auth required)
└── DELETE  /api/products/:id     # Delete product (auth required)
```

### 1.3 Authentication & Security
- **HttpOnly, SameSite=Strict session cookies** (client-side only credentials impossible to access via DevTools)
- **Rate-limited login attempts** (prevent brute force attacks)
- **Environment-configured owner secret** (`OWNER_PASSWORD` env var)
- **Server-side password hashing** (bcrypt in production)

### 1.4 Data Persistence
- **Static seed**: `products.json` serves as initial data source
- **API layer**: Writes back to `products.json` or database
- **Export functionality**: Backup/restore via JSON export

## 2. Storefront Refactor

### 2.1 Dynamic Catalog Rendering
**Before (index-based hydration):**
```javascript
const cards = document.querySelectorAll('.product-card');
products.forEach((product, index) => {
  cards[index].querySelector('h3').textContent = product.name;
});
```

**After (dynamic rendering):**
```javascript
function renderProductCards() {
  const grid = document.getElementById('products-grid');
  grid.innerHTML = '';
  
  storefrontState.products.forEach(product => {
    const card = createProductCardElement(product);
    grid.appendChild(card);
  });
}
```

### 2.2 Preserved Features
- ✅ Category filtering (`.category-filter`)
- ✅ Search filtering (`#search-input`)
- ✅ Sort options (`#sort-select`: featured, price-low, price-high, popularity)
- ✅ Cart management (`#cart-panel` add/quantity/remove/currency checks)
- ✅ Dimensional portal launches (`.product-card[data-portal-category]`)
- ✅ Quick View modal with visual (`openQuickViewWithVisual()`)

### 2.3 CSS Fixes Applied
```css
/* Product price spanning full width */
.product-price {
  grid-column: 1 / -1;
  /* Additional styling... */
}

/* Active "Add to cart" button styling */
.btn-card:not(:disabled) {
  background: linear-gradient(135deg, var(--accent), var(--blue));
  color: white;
}

/* Disabled/muted inactive buttons */
.btn-card:disabled {
  cursor: not-allowed;

## 3. Admin Dashboard Features

### 3.1 Visual Consistency
- Uses Richi's design tokens (`--page`, `--surface`, `--accent`, etc.)
- Dark mode default with `body.light` theme support
- `:focus-visible` outlines for accessibility
- `prefers-reduced-motion` media query support

### 3.2 Owner Sign-In Gate
```html
<div class="admin-login-container">
  <div class="admin-login-box">
    <h2 class="admin-login-title">Richi Admin Portal</h2>
    <form class="admin-login-form">
      <label class="admin-label">Owner Password</label>
      <input type="password" class="admin-input" id="admin-password">
      <button type="submit" class="btn-primary">Sign In</button>
    </form>
  </div>
</div>
```

### 3.3 Add Product Form
- **Category selector**: `processors`, `graphics-cards`, `motherboards`, `memory`, `storage`, `gear`, `build`
- **Visual variant picker**: Live SVG preview (`amd-ryzen`, `intel-core`, `gpu-trifan`, `mobo-atx`, `ram-rgb`, `ssd-heatsink`, `gear-keyboard`)
- **Product name** (required)
- **Short description** (optional)
- **Custom price input** (validated: > 0)
- **Currency selector**: Default `USD`, options: USD, EUR, GBP
- **Popularity score**: Optional (0-100)
- **Auto-generated productId**: e.g., `RICHI-CPU-002` with uniqueness validation

### 3.4 Product Management List
- **Search/filter by category**
- **SVG thumbnail** preview for each product
- **Display fields**: ID, name, category, current price
- **Quick inline price editor**: Change price → Save in one step
- **Full edit mode**: Edit name, description, category, variant, popularity
- **Remove product**: Confirmation prompt before delete
- **Live feedback banner**: Success/error messages with `aria-live="polite"`
- **Export products.json**: Backup utility button
  opacity: 0.6;
  background-color: transparent !important;
  color: var(--text-secondary) !important;
}
```

## 6. File Structure
```
RICCHII/
├── richi.html          # Public storefront entry point
├── richi.css           # Storefront + Admin styles
├── richi.js            # Frontend JS (storefront + admin)
├── products.json       # Product data store
├── admin.html          # Admin dashboard entry point (private)
└── DEVELOPMENT_PLAN.md # This file
```

---

## 7. Next Steps

1. ✅ Create all frontend files (`richi.html`, `richi.css`, `richi.js`, `admin.html`)
2. ✅ Create initial `products.json` with sample products
3. ⏳ Implement Node.js server backend (server.js)
4. ⏳ Set up environment configuration (.env)
5. ⏳ Run verification tests
6. ⏳ Document API usage in API.md

---

## 8. Security Best Practices

- Never commit `.env` files with passwords
- Use bcrypt for password hashing in production
- Implement CSRF protection for cookie-based auth
- Add rate limiting middleware (express-rate-limit)
- Validate all input data server-side

---

**Version**: 1.0  
**Last Updated**: December 2026  
**Status**: Development Phase