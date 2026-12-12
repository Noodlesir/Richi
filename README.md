# Richi Storefront - Premium Computer Components Shop

A modern, responsive storefront for premium computer components with a hidden Admin Dashboard for store owners to manage products without code changes.

---

## 🚀 Quick Start

### 1. Start the Static Site

Run a local HTTP server from the project folder (do not open the HTML files as `file://` URLs):

```bash
# Using Python
py -m http.server 8000

# Or using Node.js
npx serve .
```

Open `http://localhost:8000/richi.html` for the storefront or `http://localhost:8000/admin.html` for the admin demo.
In VS Code, you can also use the Live Server extension and open `admin.html` through its local server URL.

### 2. Access Admin Dashboard

To open the local admin demo:

1. Start the static site as described above.
2. Visit `http://localhost:8000/admin.html`.
3. Enter the demo password: `richi_admin_2024`.
4. Add products, update prices, delete products, or export the catalog.

This is a browser-only demo, not secure owner authentication. Product edits are stored in that browser's local storage; use Export to download the updated JSON. There is currently no backend to write changes to the project file or protect an admin route.

---

## 📁 Project Structure

```
RICCHII/
├── richi.html          # Public storefront entry point
├── richi.css           # Styles (storefront + admin)
├── richi.js            # JavaScript (dynamic rendering + admin logic)
├── admin.html          # Admin dashboard (private entry point)
├── products.json       # Product data store
├── DEVELOPMENT_PLAN.md # Detailed development documentation
└── README.md           # This file
```

---

## 🎨 Features

### Public Storefront
- ✅ Dynamic product catalog rendering (non-index-based)
- ✅ Search & filter by category
- ✅ Sort by: Featured, Price (Low/High), Popularity
- ✅ Shopping cart with quantity management
- ✅ Quick View modal with product visuals
- ✅ Portal dimensional launches
- ✅ Dark mode default + light theme support
- ✅ Fully responsive (mobile/tablet/desktop)
- ✅ Accessible (keyboard navigation, ARIA labels)

### Local Admin Demo
- Demo password gate (not security; password is present in client-side code)
- ➕ Add new products
- ✏️ Update product prices
- 🗑️ Delete products with confirmation
- 🔍 Search products
- 💾 Export catalog JSON

---

## 🔐 Admin Access

### Default Owner Password
```
richi_admin_2024
```

This is a demo password only. Changing it in `richi.js` does not provide production security because browser code is publicly accessible. Do not use this admin page on a public deployment.

---

## 🛠️ Development Setup

Serve the folder over HTTP using the Quick Start instructions. The admin demo saves to browser local storage and exports JSON; it does not save directly to `products.json`.

---

## 📊 Sample Products

The `products.json` includes 7 sample products across categories:

- **Processors**: AMD Ryzen 9 7950X, Intel Core i9-14900K
- **Graphics Cards**: RTX 4090
- **Motherboards**: X670E ATX
- **Memory**: RGB Memory Kit 32GB
- **Storage**: NVMe SSD 2TB
- **Gear**: RGB Mechanical Keyboard

Each with unique SVG visual variants.

---

## 🎯 Implementation Notes

### 1. Separate Admin Page
`admin.html` is a separate entry point and is not linked from the storefront. The password prompt is client-side only and does not protect the page or data from a determined user.

### 2. Dynamic Catalog Rendering
Products are rendered dynamically from `storefrontState.products`, not index-based hydration. Adding/removing products automatically updates the grid.

### 3. CSS Fixes Applied
- `.product-price` spans full width (`grid-column: 1 / -1`)
- Active "Add to cart" buttons styled intentionally
- Disabled buttons muted with proper cursor state

---

## 🔧 Backend Status

No backend or API server is included. Production authentication and shared product persistence require a server implementation; the current admin page is for local demonstration only.

---

## 📝 Verification Checklist

Before deploying to production:

- [ ] Unauthenticated requests to `/api/products` return 401
- [ ] Admin dashboard hidden from public storefront DOM
- [ ] Adding a product appears immediately after reload
- [ ] Category filters, sorting, search all work with new products
- [ ] Quick View modal displays correct data
- [ ] Add to Cart works for all new products
- [ ] Removing product deletes cleanly from storefront
- [ ] Responsive layout works on mobile/tablet/desktop
- [ ] Both dark and light themes render correctly
- [ ] Keyboard-only navigation works
- [ ] Zero console errors in DevTools

---

## 🤝 Support

For questions or issues, refer to `DEVELOPMENT_PLAN.md` for implementation details.

---

**Version**: 1.0  
**License**: Proprietary  
**Last Updated**: December 2026