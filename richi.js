/**
 * Richi Storefront - Admin Dashboard & Public Store
 * 
 * This file handles:
 * 1. Dynamic storefront catalog rendering (non-index-based hydration)
 * 2. Cart management
 * 3. Category filtering and sorting
 * 4. Quick View modals
 * 5. Portal dimensional launches
 * 6. Admin Dashboard with authentication and CRUD operations
 */

// ============== Configuration & State ==============

const CONFIG = {
  API_BASE: '/api',
  SESSION_COOKIE_NAME: 'richi_session',
  SESSION_DURATION_MS: 24 * 60 * 60 * 1000,
  OWNER_PASSWORD: 'richi_admin_2024'
};

// SVG Markup variants for visual previews
const SVG_MARKUP_VARIANTS = {
  'amd-ryzen': '<svg viewBox="0 0 100 60"><circle cx="50" cy="30" r="25" fill="#9b23ea"/><path d="M25,30 L35,35 M65,35 L75,30 M25,40 L35,35 M65,35 L75,40" stroke="#fff" stroke-width="2"/><circle cx="50" cy="15" r="8" fill="#ffcc00"/><text x="45" y="25" font-size="8" fill="#fff">AMDR</text></svg>',
  'intel-core': '<svg viewBox="0 0 100 60"><circle cx="50" cy="30" r="25" fill="#0071c5"/><path d="M25,30 L35,40 M65,40 L75,30" stroke="#fff" stroke-width="3"/><rect x="38" y="15" width="24" height="25" rx="5" fill="#fff"/><text x="45" y="28" font-size="8" fill="#0071c5">INTEL</text></svg>',
  'gpu-trifan': '<svg viewBox="0 0 100 60"><path d="M10,15 L90,15 L80,30 L90,45 L10,45 Z" fill="#7c3aed"/><circle cx="50" cy="30" r="12" fill="#ffd700"/><circle cx="50" cy="30" r="6" fill="#fff"/><text x="38" y="34" font-size="7" fill="#fff">TRIFAN</text></svg>',
  'mobo-atx': '<svg viewBox="0 0 100 60"><rect x="5" y="5" width="90" height="50" rx="8" fill="#3b82f6"/><circle cx="45" cy="30" r="15" fill="#fff"/><text x="40" y="36" font-size="7" fill="#000">ATX</text><circle cx="65" cy="30" r="15" fill="#fff"/><text x="60" y="36" font-size="7" fill="#000">LGA</text></svg>',
  'ram-rgb': '<svg viewBox="0 0 100 60"><rect x="10" y="15" width="80" height="30" rx="4" fill="#3b82f6"/><circle cx="30" cy="30" r="3" fill="#ff00ff"/><circle cx="50" cy="30" r="3" fill="#ffff00"/><circle cx="70" cy="30" r="3" fill="#00ff00"/><circle cx="30" cy="30" r="2" fill="#00ffff"/><circle cx="50" cy="30" r="2" fill="#ff00ff"/><circle cx="70" cy="30" r="2" fill="#ffff00"/></svg>',
  'ssd-heatsink': '<svg viewBox="0 0 100 60"><rect x="5" y="10" width="90" height="40" rx="8" fill="#333"/><rect x="15" y="20" width="70" height="20" rx="4" fill="#555"/><circle cx="50" cy="35" r="18" fill="#ffcc00"/><text x="38" y="42" font-size="6" fill="#000">NVMe</text></svg>',
  'gear-keyboard': '<svg viewBox="0 0 100 60"><rect x="5" y="15" width="90" height="30" rx="4" fill="#2a2a2a"/><path d="M15,18 L20,22 M15,37 L20,41 M35,18 L40,22 M35,37 L40,41 M60,18 L65,22 M60,37 L65,41 M85,18 L90,22 M85,37 L90,41" stroke="#ff00ff" stroke-width="2"/><circle cx="45" cy="25" r="4" fill="#00ff00"/><circle cx="50" cy="35" r="4" fill="#ffff00"/><circle cx="55" cy="25" r="4" fill="#ff00ff"/></svg>'
};

const VARIANT_DISPLAY_NAMES = {
  'amd-ryzen': 'AMD Ryzen',
  'intel-core': 'Intel Core',
  'gpu-trifan': 'RTX Trifan',
  'mobo-atx': 'ATX Motherboard',
  'ram-rgb': 'RGB Memory',
  'ssd-heatsink': 'NVMe SSD',
  'gear-keyboard': 'Mechanical Keyboard'
};

const DEFAULT_VARIANT = 'amd-ryzen';

let storefrontState = {
  products: [],
  cart: [],
  sortOption: 'featured',
  searchQuery: '',
  categoryFilter: ''
};

let adminState = {
  isAuthenticated: false,
  sessionToken: null
};

// ============== Utility Functions ==============

const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

const generateProductId = (category, existingIds) => {
  const baseName = `${category.toUpperCase().replace(/-/g, '')}`;
  let counter = 1;
  while (existingIds.some(id => id.startsWith(`${baseName}-00`))) {
    counter++;
  }
  return `${baseName}-${String(counter).padStart(3, '0')}`;
};

const formatPrice = (price, currency = 'USD') => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(price);

const sanitizeInput = (str) => str ? String(str).trim().replace(/[<>]/g, '') : '';

const escapeHtml = (str) => {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
};

/**
 * API call with authentication support
 */
const apiCall = async (endpoint, method = 'GET', body = null) => {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  
  const sessionId = document.cookie?.split(';').find(c => c.trim().startsWith(CONFIG.SESSION_COOKIE_NAME))?.split('=')[1]?.trim();
  if (sessionId) headers['Authorization'] = `Bearer ${sessionId}`;

  const url = `${CONFIG.API_BASE}${endpoint}`;
  let response;

  try {
    response = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : null });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'API Error' }));
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API call to ${endpoint} failed:`, error);
    if (method !== 'GET') throw error;
    return null;
  }
};

/**
 * Get products from JSON file or API
 */
const getProducts = async () => {
  const productsJson = await fetch('products.json').then(r => r.json());
  return productsJson.products || [];
};

/**
 * Dynamically render product cards from the catalog
 */
function renderProductCards() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  grid.innerHTML = '';

  storefrontState.products.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.setAttribute('data-portal-category', product.category);

    const popularityBadge = product.popularity ? 
      `<span class="popularity-badge">⭐ ${product.popularity}</span>` : '';

    const svgMarkup = SVG_MARKUP_VARIANTS[product.variant] || SVG_MARKUP_VARIANTS[DEFAULT_VARIANT];

    card.innerHTML = `
      <button class="quick-view-btn" aria-label="Quick view" title="Quick view">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M1 12s4-8 11-8 12 8 12 8-4 8-12 8-12-8-12-8z"/><circle cx="12" cy="12" r="3"/>
        </svg>
      </button>
      ${popularityBadge}
      <div class="card-variant-svg">
        <svg viewBox="0 0 100 60">${svgMarkup}</svg>
      </div>
      <div class="product-card-header">
        <div>
          <h3 class="product-name">${escapeHtml(product.name)}</h3>
          <span class="product-category">${escapeHtml(product.category).replace('-', ' ')}</span>
        </div>
      </div>
      ${popularityBadge}
      <div class="product-price">
        <span>${formatPrice(product.price, product.currency)}</span>
      </div>
      <button class="btn-card" data-product-id="${product.id}" aria-label="Add to cart">
        Add to Cart
      </button>
    `;

    const addToCartBtn = card.querySelector('.btn-card');
    if (addToCartBtn) {
      addToCartBtn.addEventListener('click', () => addToCart(product));
    }

    const quickViewBtn = card.querySelector('.quick-view-btn');
    if (quickViewBtn) {
      quickViewBtn.addEventListener('click', () => openQuickView(product));
    }

    card.addEventListener('click', (e) => {
      if (!e.target.closest('.btn-card') && !e.target.closest('.quick-view-btn')) {
        launchPortal(product);
      }
    });

    grid.appendChild(card);
  });
}

/**
 * Apply search and sort filters
 */
function applyFilters() {
  const filtered = storefrontState.products.filter(product => {
    const matchesSearch = !storefrontState.searchQuery || 
      product.name.toLowerCase().includes(storefrontState.searchQuery.toLowerCase());
    const matchesCategory = !storefrontState.categoryFilter || 
      product.category === storefrontState.categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const sortOptions = {
    'featured': (p) => p.popularity || 0,
    'price-low': (p) => p.price,
    'price-high': (p) => -p.price,
    'popularity': (p) => p.popularity || 0
  };

  const sorted = [...filtered].sort((a, b) => 
    sortOptions[storefrontState.sortOption](b) - sortOptions[storefrontState.sortOption](a)
  );

  renderProductCards();
}

/**
 * Add item to cart
 */
async function addToCart(product) {
  if (product.currency !== 'USD') {
    showStatus(`${product.name} is priced in ${product.currency}. Current checkout supports USD only.`, 'warning');
    return;
  }

  const existingItem = storefrontState.cart.find(item => item.id === product.id);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    storefrontState.cart.push({ ...product, quantity: 1 });
  }

  updateCartCount();
  renderCartItems();
  showStatus(`${product.name} added to cart!`, 'success');
}

/**
 * Remove item from cart
 */
async function removeFromCart(productId) {
  const index = storefrontState.cart.findIndex(item => item.id === productId);
  if (index > -1) {
    storefrontState.cart.splice(index, 1);
    updateCartCount();
    renderCartItems();
  }
}

/**
 * Update cart item quantity
 */
async function updateCartItemQuantity(productId, change) {
  const item = storefrontState.cart.find(item => item.id === productId);
  if (!item) return;

  const newQuantity = item.quantity + change;
  if (newQuantity <= 0) {
    removeFromCart(productId);
  } else {
    item.quantity = newQuantity;
    renderCartItems();
  }
}

function updateCartCount() {
  const countEl = document.querySelector('.cart-count');
  if (countEl) {
    const total = storefrontState.cart.reduce((sum, item) => sum + item.quantity, 0);
    countEl.textContent = total;
    countEl.style.display = total > 0 ? 'block' : 'none';
  }
}

function renderCartItems() {
  const container = document.querySelector('.cart-items');
  if (!container) return;

  if (storefrontState.cart.length === 0) {
    container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">Your cart is empty.</p>';
    return;
  }

  container.innerHTML = storefrontState.cart.map(item => `
    <div class="cart-item" data-product-id="${item.id}">
      <div class="cart-item-svg">
        <svg viewBox="0 0 100 60">${SVG_MARKUP_VARIANTS[item.variant] || SVG_MARKUP_VARIANTS[DEFAULT_VARIANT]}</svg>
      </div>
      <div class="cart-item-info">
        <div class="cart-item-name">${escapeHtml(item.name)}</div>
        <div class="cart-item-price">${formatPrice(item.price, item.currency)}</div>
        <div class="cart-item-quantity-controls">
          <button class="qty-btn" data-product-id="${item.id}" data-action="decrease">−</button>
          <span>${item.quantity}</span>
          <button class="qty-btn" data-product-id="${item.id}" data-action="increase">+</button>
        </div>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.cart-item-quantity-controls .qty-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const action = e.target.dataset.action;
      const productId = e.target.closest('.cart-item').dataset.productId;
      updateCartItemQuantity(productId, action === 'increase' ? 1 : -1);
    });
  });

  document.querySelectorAll('.remove-item-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = e.target.closest('.cart-item').dataset.productId;
      removeFromCart(productId);
    });
  });
}

function calculateCartTotal() {
  const total = storefrontState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  document.getElementById('cart-total-price').textContent = formatPrice(total);
}

/**
 * Open cart panel
 */
function toggleCartPanel() {
  const panel = document.querySelector('.cart-panel');
  if (panel) {
    panel.classList.toggle('open');
  } else {
    createCartPanel();
    const btn = document.querySelector('.cart-btn');
    if (btn) btn.click();
  }
}

function createCartPanel() {
  const panel = document.createElement('div');
  panel.className = 'cart-panel';
  panel.innerHTML = `
    <div class="cart-header">
      <h2>Your Cart</h2>
      <button class="close-cart-btn">&times;</button>
    </div>
    <div class="cart-items"></div>
    <div class="cart-footer">
      <div class="cart-total">
        <span>Total:</span>
        <span id="cart-total-price">$0.00</span>
      </div>
      <button class="btn-primary" style="width: 100%;">Checkout (Coming Soon)</button>
    </div>
  `;

  document.body.appendChild(panel);

  const closeBtn = panel.querySelector('.close-cart-btn');
  closeBtn.addEventListener('click', () => panel.classList.remove('open'));

  renderCartItems();
}

/**
 * Open quick view modal
 */
function openQuickView(product) {
  const modal = document.getElementById('quick-view-modal');
  const content = document.getElementById('quick-view-content');

  if (!modal || !content) return;

  const svgMarkup = SVG_MARKUP_VARIANTS[product.variant] || SVG_MARKUP_VARIANTS[DEFAULT_VARIANT];

  content.innerHTML = `
    <div class="quick-view-image">
      <svg viewBox="0 0 100 60">${svgMarkup}</svg>
    </div>
    <div class="quick-view-details">
      <h2 class="quick-view-title">${escapeHtml(product.name)}</h2>
      ${product.category ? `<span style="color: var(--text-secondary); text-transform: uppercase;">${escapeHtml(product.category).replace('-', ' ')}</span>` : ''}
      <div class="quick-view-price">${formatPrice(product.price, product.currency)}</div>
      <p class="quick-view-description">${escapeHtml(product.description || 'No description available.')}</p>
      ${product.popularity ? `<span style="color: var(--accent);">⭐ Popularity: ${product.popularity}</span>` : ''}
      <button class="portal-button" data-category="${product.category}" data-product-id="${product.id}">
        Launch to Portal
      </button>
      <button class="btn-primary" onclick="addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">Add to Cart</button>
    </div>
  `;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });
}

function closeModal() {
  const modal = document.getElementById('quick-view-modal');
  const content = document.getElementById('quick-view-content');
  if (modal && content) {
    modal.classList.remove('open');
    content.innerHTML = '';
  }
  document.body.style.overflow = '';
}

/**
 * Launch portal to product category
 */
function launchPortal(product) {
  const button = document.createElement('button');
  button.className = 'portal-button';
  button.textContent = `Enter ${escapeHtml(product.name)}`;
  button.onclick = () => {
    console.log(`Launching portal to ${product.category} dimension...`);
    showStatus(`Launching to ${escapeHtml(product.name)} portal...`, 'success');
    closeModal();
  };

  const existingButton = document.querySelector('.portal-button');
  if (existingButton) {
    existingButton.replaceWith(button);
  } else {
    document.body.appendChild(button);
  }
}

/**
 * Show status message banner
 */
function showStatus(message, type = 'success') {
  const banner = document.getElementById('status-banner');
  if (banner) {
    banner.textContent = message;
    banner.className = `status-banner ${type}`;
    banner.style.display = 'block';

    setTimeout(() => {
      banner.style.display = 'none';
    }, 5000);
  }
}

// ============== Initialization ==============

/**
 * Initialize storefront
 */
async function initStorefront() {
  try {
    // Load initial products from JSON file
    const products = await getProducts();
    storefrontState.products = products;
    
    renderProductCards();
    updateCartCount();
    
    // Event listeners
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        storefrontState.searchQuery = e.target.value;
        applyFilters();
      });
    }

    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        storefrontState.sortOption = e.target.value;
        applyFilters();
      });
    }

    // Category filter buttons
    const categoryButtons = document.querySelectorAll('.category-filter button');
    categoryButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        categoryButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        storefrontState.categoryFilter = btn.dataset.category || '';
        applyFilters();
      });
    });

    // Cart toggle
    const cartBtn = document.querySelector('.cart-btn');
    if (cartBtn) {
      cartBtn.addEventListener('click', toggleCartPanel);
    }

  } catch (error) {
    console.error('Failed to initialize storefront:', error);
    showStatus('Failed to load products. Please try again later.', 'error');
  }
}

// ============== Admin Dashboard ==============

const ADMIN_STORAGE_KEY = 'richi-admin-products';
const PRODUCT_CATEGORIES = ['processors', 'graphics-cards', 'motherboards', 'memory', 'storage', 'gear', 'build'];
const PRODUCT_CURRENCIES = ['USD', 'EUR', 'GBP'];

function renderAdminLogin() {
  const container = document.getElementById('admin-app');
  container.innerHTML = `
    <main class="admin-login-container">
      <section class="admin-login-box" aria-labelledby="admin-login-title">
        <h1 class="admin-login-title" id="admin-login-title">Richi Admin Portal</h1>
        <p class="admin-notice">Local demo dashboard. This password is not secure authentication; do not expose this page publicly.</p>
        <form class="admin-login-form" id="admin-login-form">
          <label class="admin-label" for="admin-password">Owner password</label>
          <input class="admin-input" type="password" id="admin-password" autocomplete="current-password" required>
          <button class="btn-primary" type="submit">Sign in</button>
          <p id="admin-login-error" class="admin-error" role="alert"></p>
        </form>
      </section>
    </main>
  `;

  container.querySelector('#admin-login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const password = container.querySelector('#admin-password').value;
    if (password !== CONFIG.OWNER_PASSWORD) {
      container.querySelector('#admin-login-error').textContent = 'Incorrect password. Please try again.';
      return;
    }

    adminState.isAuthenticated = true;
    try {
      const savedProducts = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (savedProducts !== null) {
        const parsedProducts = JSON.parse(savedProducts);
        if (!Array.isArray(parsedProducts)) throw new Error('Saved product data must be an array.');
        storefrontState.products = parsedProducts;
      } else {
        storefrontState.products = await getProducts();
      }
      renderAdminDashboard();
    } catch (error) {
      adminState.isAuthenticated = false;
      console.error('Could not load admin product data:', error);
      container.querySelector('#admin-login-error').textContent =
        'Could not load products. Serve this folder over HTTP and check products.json.';
    }
  });
}

function renderAdminDashboard() {
  const container = document.getElementById('admin-app');
  if (!container || !adminState.isAuthenticated) return;

  container.innerHTML = `
    <div class="admin-dashboard-layout">
      <header class="admin-header">
        <h1 class="admin-title">Richi Admin Dashboard</h1>
        <button class="btn-secondary" id="admin-sign-out" type="button">Sign out</button>
      </header>
      <main class="admin-content">
        <p class="admin-notice">Demo mode: changes are saved in this browser only. Export the catalog to download a backup; no server or product-file write access is configured.</p>
        <section class="product-form-section">
          <h2 class="product-form-title">Add product</h2>
          <form class="form-grid" id="admin-product-form">
            <div class="form-group"><label for="new-product-name">Product name</label><input id="new-product-name" name="name" required></div>
            <div class="form-group"><label for="new-product-category">Category</label><select id="new-product-category" name="category" required>${PRODUCT_CATEGORIES.map(category => `<option value="${category}">${category.replace('-', ' ')}</option>`).join('')}</select></div>
            <div class="form-group"><label for="new-product-description">Description</label><input id="new-product-description" name="description"></div>
            <div class="form-group"><label for="new-product-variant">Visual variant</label><select id="new-product-variant" name="variant">${Object.keys(SVG_MARKUP_VARIANTS).map(variant => `<option value="${variant}">${VARIANT_DISPLAY_NAMES[variant]}</option>`).join('')}</select></div>
            <div class="form-group"><label for="new-product-price">Price</label><input id="new-product-price" name="price" type="number" min="0.01" step="0.01" required></div>
            <div class="form-group"><label for="new-product-currency">Currency</label><select id="new-product-currency" name="currency">${PRODUCT_CURRENCIES.map(currency => `<option value="${currency}">${currency}</option>`).join('')}</select></div>
            <div class="form-group"><label for="new-product-popularity">Popularity (0–100)</label><input id="new-product-popularity" name="popularity" type="number" min="0" max="100"></div>
            <div class="form-group"><button class="btn-primary" type="submit">Add product</button></div>
          </form>
        </section>
        <section class="product-list-section">
          <div class="section-header"><h2>Product catalog</h2><input class="product-search" id="admin-product-search" type="search" placeholder="Search products" aria-label="Search products"></div>
          <div class="product-list" id="admin-product-list"></div>
          <div class="admin-actions"><button class="btn-secondary" id="admin-export" type="button">Export products.json</button></div>
        </section>
      </main>
    </div>
  `;

  container.querySelector('#admin-sign-out').addEventListener('click', () => {
    adminState.isAuthenticated = false;
    renderAdminLogin();
  });
  container.querySelector('#admin-product-form').addEventListener('submit', handleAdminProductSubmit);
  container.querySelector('#admin-product-search').addEventListener('input', (event) => {
    renderAdminProductList(event.target.value);
  });
  container.querySelector('#admin-product-list').addEventListener('click', handleAdminProductAction);
  container.querySelector('#admin-export').addEventListener('click', exportProducts);
  renderAdminProductList();
}

function renderAdminProductList(searchQuery = '') {
  const container = document.getElementById('admin-product-list');
  if (!container) return;

  const query = searchQuery.trim().toLowerCase();
  const products = storefrontState.products.filter(product =>
    !query || product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query)
  );
  container.innerHTML = products.length ? products.map(product => `
    <article class="product-item">
      <div class="product-item-thumbnail">${SVG_MARKUP_VARIANTS[product.variant] || SVG_MARKUP_VARIANTS[DEFAULT_VARIANT]}</div>
      <div class="product-item-info">
        <h3>${escapeHtml(product.name)}</h3>
        <span class="product-item-category">${escapeHtml(product.category.replace('-', ' '))}</span>
        <span class="admin-product-id">${escapeHtml(product.id)}</span>
      </div>
      <div class="product-item-actions">
        <label class="sr-only" for="price-${escapeHtml(product.id)}">Price for ${escapeHtml(product.name)}</label>
        <input class="price-edit-input" id="price-${escapeHtml(product.id)}" type="number" min="0.01" step="0.01" value="${Number(product.price)}" data-action="price">
        <button class="price-edit-save-btn" type="button" data-action="save" data-product-id="${escapeHtml(product.id)}">Save price</button>
        <button class="btn-danger btn-sm" type="button" data-action="delete" data-product-id="${escapeHtml(product.id)}">Delete</button>
      </div>
    </article>
  `).join('') : '<p>No products match your search.</p>';
}

function handleAdminProductSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const price = Number(formData.get('price'));
  const popularityValue = formData.get('popularity');
  const popularity = popularityValue === '' ? 0 : Number(popularityValue);
  const name = sanitizeInput(formData.get('name'));

  if (!name || !Number.isFinite(price) || price <= 0 || !Number.isFinite(popularity) || popularity < 0 || popularity > 100) {
    showStatus('Enter a product name, a price greater than zero, and popularity from 0 to 100.', 'error');
    return;
  }

  const prefix = String(formData.get('category')).toUpperCase().replace(/-/g, '');
  const existingIds = storefrontState.products.map(product => product.id);
  let suffix = 1;
  while (existingIds.includes(`${prefix}-${String(suffix).padStart(3, '0')}`)) suffix++;
  storefrontState.products.push({
    id: `${prefix}-${String(suffix).padStart(3, '0')}`,
    name,
    category: String(formData.get('category')),
    description: sanitizeInput(formData.get('description')),
    variant: String(formData.get('variant')),
    price,
    currency: String(formData.get('currency')),
    popularity
  });

  if (persistAdminProducts()) {
    form.reset();
    renderAdminProductList(document.getElementById('admin-product-search').value);
    showStatus('Product added and saved in this browser.', 'success');
  }
}

function handleAdminProductAction(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const productId = button.dataset.productId;

  if (button.dataset.action === 'delete') {
    if (!confirm('Delete this product?')) return;
    storefrontState.products = storefrontState.products.filter(product => product.id !== productId);
    if (persistAdminProducts()) {
      renderAdminProductList(document.getElementById('admin-product-search').value);
      showStatus('Product deleted.', 'success');
    }
    return;
  }

  if (button.dataset.action === 'save') {
    const item = button.closest('.product-item');
    const price = Number(item.querySelector('[data-action="price"]').value);
    if (!Number.isFinite(price) || price <= 0) {
      showStatus('Price must be greater than zero.', 'error');
      return;
    }
    const product = storefrontState.products.find(entry => entry.id === productId);
    if (!product) {
      showStatus('That product is no longer in the catalog.', 'error');
      return;
    }
    product.price = price;
    if (persistAdminProducts()) showStatus('Price updated.', 'success');
  }
}

function persistAdminProducts() {
  try {
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(storefrontState.products));
    return true;
  } catch (error) {
    console.error('Could not save admin products:', error);
    showStatus('Could not save changes in browser storage.', 'error');
    return false;
  }
}

function exportProducts() {
  const data = JSON.stringify({ products: storefrontState.products }, null, 2);
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'products.json';
  link.click();
  URL.revokeObjectURL(url);
}

function init() {
  if (document.getElementById('admin-app')) {
    renderAdminLogin();
  } else {
    initStorefront();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}