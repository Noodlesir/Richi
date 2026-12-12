"use strict";

(() => {
  const DEMO_PASSWORD = "richi_admin_2024";
  const STORAGE_KEY = "richi-admin-products";
  const CATEGORIES = new Set(["processors", "graphics-cards", "motherboards", "memory", "storage", "gear", "build"]);
  const CURRENCIES = new Set(["USD", "EUR", "GBP"]);

  const loginPanel = document.getElementById("login-panel");
  const dashboard = document.getElementById("dashboard");
  const loginForm = document.getElementById("login-form");
  const loginMessage = document.getElementById("login-message");
  const dashboardMessage = document.getElementById("dashboard-message");
  const productForm = document.getElementById("product-form");
  const productList = document.getElementById("product-list");
  const productCount = document.getElementById("product-count");
  const emptyState = document.getElementById("empty-state");
  const searchInput = document.getElementById("catalog-search");
  const saveButton = document.getElementById("save-product");
  const cancelEditButton = document.getElementById("cancel-edit");
  let catalogProducts = [];
  let products = [];
  let editingProductId = null;

  function setMessage(element, message, isError) {
    element.textContent = message;
    element.classList.toggle("error", Boolean(isError));
  }

  function validateProducts(value) {
    if (!Array.isArray(value)) throw new Error("Catalog data must be a JSON array.");
    const ids = new Set();
    value.forEach((product, index) => {
      if (!product || typeof product !== "object") throw new Error(`Product ${index + 1} is invalid.`);
      const { productId, category, name, description, price, currency, popularity } = product;
      if (typeof productId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_-]{1,39}$/.test(productId)) {
        throw new Error(`Product ${index + 1} needs a valid product ID.`);
      }
      if (ids.has(productId)) throw new Error(`Duplicate product ID: ${productId}.`);
      ids.add(productId);
      if (!CATEGORIES.has(category)) throw new Error(`Product ${productId} has an unsupported category.`);
      if (typeof name !== "string" || !name.trim()) throw new Error(`Product ${productId} needs a name.`);
      if (typeof description !== "string") throw new Error(`Product ${productId} has an invalid description.`);
      if (!Number.isFinite(Number(price)) || Number(price) <= 0) throw new Error(`Product ${productId} needs a valid price.`);
      if (!CURRENCIES.has(currency)) throw new Error(`Product ${productId} has an unsupported currency.`);
      if (!Number.isFinite(Number(popularity)) || Number(popularity) < 0 || Number(popularity) > 100) {
        throw new Error(`Product ${productId} needs a popularity score from 0 to 100.`);
      }
    });
    return value.map((product) => ({
      ...product,
      productId: product.productId.trim(),
      name: product.name.trim(),
      description: product.description.trim(),
      price: Number(product.price),
      popularity: Number(product.popularity)
    }));
  }

  async function loadCatalog() {
    const response = await fetch("products.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load products.json (HTTP ${response.status}).`);
    const loaded = validateProducts(await response.json());
    catalogProducts = loaded.map((product) => ({ ...product }));

    let saved;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      throw new Error(`Browser storage is unavailable: ${error.message}`);
    }

    products = saved === null ? loaded : validateProducts(JSON.parse(saved));
  }

  function formatPrice(product) {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: product.currency
    }).format(product.price);
  }

  function createCell(text, className) {
    const cell = document.createElement("td");
    if (className) cell.className = className;
    cell.textContent = text;
    return cell;
  }

  function renderProducts() {
    const query = searchInput.value.trim().toLowerCase();
    const visibleProducts = products.filter((product) =>
      `${product.name} ${product.productId} ${product.category}`.toLowerCase().includes(query)
    );
    productList.replaceChildren();
    productCount.textContent = String(products.length);
    emptyState.hidden = visibleProducts.length > 0;

    visibleProducts.forEach((product) => {
      const row = document.createElement("tr");
      const identityCell = document.createElement("td");
      const name = document.createElement("span");
      const id = document.createElement("span");
      name.className = "product-name";
      id.className = "product-id";
      name.textContent = product.name;
      id.textContent = product.productId;
      identityCell.append(name, id);

      const categoryCell = createCell(product.category.replace(/-/g, " "), "category-name");
      const priceCell = createCell(formatPrice(product));
      const actionCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "row-actions";
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "button button-secondary";
      editButton.dataset.action = "edit";
      editButton.dataset.productId = product.productId;
      editButton.textContent = "Edit";
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "button button-danger";
      deleteButton.dataset.action = "delete";
      deleteButton.dataset.productId = product.productId;
      deleteButton.textContent = "Delete";
      actions.append(editButton, deleteButton);
      actionCell.append(actions);
      row.append(identityCell, categoryCell, priceCell, actionCell);
      productList.append(row);
    });
  }

  function persistProducts(nextProducts) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProducts));
    } catch (error) {
      setMessage(dashboardMessage, `Could not save changes in browser storage: ${error.message}`, true);
      return false;
    }
    products = nextProducts;
    renderProducts();
    setMessage(dashboardMessage, "Catalog changes saved in this browser.", false);
    return true;
  }

  function resetForm() {
    productForm.reset();
    editingProductId = null;
    document.getElementById("product-id").readOnly = false;
    document.getElementById("product-popularity").value = "0";
    document.getElementById("form-title").textContent = "Add a product";
    saveButton.textContent = "Add product";
    cancelEditButton.hidden = true;
  }

  function beginEdit(product) {
    editingProductId = product.productId;
    for (const [field, value] of Object.entries(product)) {
      const input = productForm.elements.namedItem(field);
      if (input) input.value = String(value);
    }
    document.getElementById("product-id").readOnly = true;
    document.getElementById("form-title").textContent = "Edit product";
    saveButton.textContent = "Save changes";
    cancelEditButton.hidden = false;
    document.getElementById("form-title").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = new FormData(loginForm).get("password");
    if (password !== DEMO_PASSWORD) {
      setMessage(loginMessage, "That demo password is incorrect.", true);
      return;
    }
    setMessage(loginMessage, "", false);
    try {
      await loadCatalog();
      loginPanel.hidden = true;
      dashboard.hidden = false;
      renderProducts();
    } catch (error) {
      setMessage(loginMessage, `${error.message} Start a local HTTP server and try again.`, true);
      console.error("Richi admin could not load its catalog.", error);
    }
  });

  productForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!productForm.reportValidity()) return;

    const formData = new FormData(productForm);
    const product = {
      productId: String(formData.get("productId")).trim(),
      category: String(formData.get("category")),
      name: String(formData.get("name")).trim(),
      description: String(formData.get("description")).trim(),
      price: Number(formData.get("price")),
      currency: String(formData.get("currency")),
      popularity: Number(formData.get("popularity"))
    };
    const candidate = editingProductId
      ? products.map((current) => current.productId === editingProductId ? product : current)
      : [...products, product];
    try {
      const validatedProducts = validateProducts(candidate);
      if (persistProducts(validatedProducts)) resetForm();
    } catch (error) {
      setMessage(dashboardMessage, error.message, true);
    }
  });

  productList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const product = products.find((item) => item.productId === button.dataset.productId);
    if (!product) {
      setMessage(dashboardMessage, "That product is no longer in the catalog.", true);
      return;
    }
    if (button.dataset.action === "edit") {
      beginEdit(product);
      return;
    }
    if (button.dataset.action === "delete" && window.confirm(`Delete "${product.name}" from this browser's catalog?`)) {
      const nextProducts = products.filter((item) => item.productId !== product.productId);
      if (persistProducts(nextProducts) && editingProductId === product.productId) resetForm();
    }
  });

  searchInput.addEventListener("input", renderProducts);
  cancelEditButton.addEventListener("click", resetForm);
  document.getElementById("sign-out").addEventListener("click", () => {
    dashboard.hidden = true;
    loginPanel.hidden = false;
    loginForm.reset();
    resetForm();
    setMessage(dashboardMessage, "", false);
    document.getElementById("admin-password").focus();
  });

  document.getElementById("export-catalog").addEventListener("click", () => {
    const blob = new Blob([`${JSON.stringify(products, null, 2)}\n`], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "products.json";
    link.click();
    URL.revokeObjectURL(url);
    setMessage(dashboardMessage, "Catalog exported. Replace products.json with the downloaded file to update the storefront catalog.", false);
  });

  document.getElementById("reset-catalog").addEventListener("click", () => {
    if (!window.confirm("Discard this browser's saved changes and reload products.json?")) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      products = catalogProducts.map((product) => ({ ...product }));
      resetForm();
      renderProducts();
      setMessage(dashboardMessage, "Browser changes cleared; showing the catalog from products.json.", false);
    } catch (error) {
      setMessage(dashboardMessage, `Could not reset browser storage: ${error.message}`, true);
    }
  });
})();
