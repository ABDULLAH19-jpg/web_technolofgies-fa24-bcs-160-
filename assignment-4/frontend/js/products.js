// ==================================================
// ASSIGNMENT 4: PRODUCTS FROM REAL REST API (MONGODB)
// Fetches GET /api/products & GET /api/products/:id
// instead of reading a local products.json file.
// ==================================================

let loadedProducts = [];
let sortOrder = "default"; // "default" | "asc" | "desc"
let searchTimer = null;

function buildProductsQuery() {
    const params = new URLSearchParams();
    const searchInput = document.getElementById("product-search");
    const checkedCategory = document.querySelector('input[name="category"]:checked');

    const query = searchInput ? searchInput.value.trim() : "";
    const category = checkedCategory ? checkedCategory.value : "all";

    if (category && category !== "all") {
        params.set("category", category);
    }
    if (query) {
        params.set("search", query);
    }
    if (sortOrder === "asc" || sortOrder === "desc") {
        params.set("sort", sortOrder);
    }

    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
}

function renderProductGrid(products) {
    const grid = document.getElementById("product-grid");
    const status = document.getElementById("grid-status");
    if (!grid || !status) return;

    if (!products || products.length === 0) {
        grid.innerHTML = "";
        grid.hidden = true;
        status.hidden = false;
        status.className = "grid-status";
        status.textContent = "No matching products found.";
        return;
    }

    status.hidden = true;
    grid.hidden = false;

    grid.innerHTML = products.map(function (product) {
        const id = CartStore.escapeHtml(product._id);
        const name = CartStore.escapeHtml(product.name);
        const image = CartStore.escapeHtml(product.image || "/images/product1.jpg");
        const price = CartStore.formatPrice(product.price);
        const category = CartStore.escapeHtml(product.category);

        return `
            <div class="col" data-category="${category}">
                <div class="product-card">
                    <a href="/product.html?id=${encodeURIComponent(product._id)}">
                        <img src="${image}" alt="${name}" loading="lazy">
                    </a>
                    <div class="product-info">
                        <h5><a href="/product.html?id=${encodeURIComponent(product._id)}" class="product-title-link">${name}</a></h5>
                        <p>${price}</p>
                        <button type="button" class="product-btn add-to-cart-btn" data-id="${id}">
                            ADD TO CART
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

async function loadAndRenderProducts() {
    const grid = document.getElementById("product-grid");
    const status = document.getElementById("grid-status");
    if (!grid || !status) return;

    status.hidden = false;
    status.className = "grid-status";
    status.textContent = "Loading products from database...";

    try {
        const products = await ApiClient.apiFetch(buildProductsQuery());
        loadedProducts = products;
        renderProductGrid(products);
    } catch (err) {
        console.error(err);
        grid.hidden = true;
        status.hidden = false;
        status.className = "grid-status grid-error";
        status.textContent = err.message || "Could not load products from /api/products. Make sure the backend server and MongoDB are running.";
    }
}

function initHomePage() {
    const grid = document.getElementById("product-grid");
    const searchInput = document.getElementById("product-search");
    const sortButton = document.getElementById("sort-price");
    const categoryInputs = document.querySelectorAll('input[name="category"]');

    if (!grid) return;

    // Event delegation for dynamically rendered Add to Cart buttons
    grid.addEventListener("click", function (event) {
        const button = event.target.closest(".add-to-cart-btn");
        if (!button) return;

        const productId = button.dataset.id;
        const product = loadedProducts.find(function (item) {
            return String(item._id) === productId;
        });
        if (!product) return;

        const defaultSize = Array.isArray(product.sizes) && product.sizes.length > 0
            ? product.sizes[0]
            : "Standard";

        CartStore.addToCart(product, 1, defaultSize);

        const originalText = button.textContent;
        button.textContent = "ADDED";
        button.disabled = true;
        setTimeout(function () {
            button.textContent = originalText;
            button.disabled = false;
        }, 700);
    });

    if (searchInput) {
        searchInput.addEventListener("input", function () {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(loadAndRenderProducts, 200);
        });
    }

    categoryInputs.forEach(function (input) {
        input.addEventListener("change", loadAndRenderProducts);
    });

    if (sortButton) {
        sortButton.addEventListener("click", function () {
            if (sortOrder === "default" || sortOrder === "desc") {
                sortOrder = "asc";
                sortButton.textContent = "SORT BY PRICE: LOW TO HIGH";
            } else {
                sortOrder = "desc";
                sortButton.textContent = "SORT BY PRICE: HIGH TO LOW";
            }
            loadAndRenderProducts();
        });
    }

    loadAndRenderProducts();
}

function renderProductDetail(product) {
    const container = document.getElementById("product-detail-root");
    if (!container) return;

    const sizes = Array.isArray(product.sizes) && product.sizes.length > 0
        ? product.sizes
        : ["Standard"];

    const sizeOptions = sizes.map(function (size, index) {
        const safe = CartStore.escapeHtml(size);
        return `<option value="${safe}"${index === 0 ? " selected" : ""}>${safe}</option>`;
    }).join("");

    document.title = `Fashion Store | ${product.name}`;

    container.innerHTML = `
        <div class="product-layout">
            <div class="detail-image">
                <img src="${CartStore.escapeHtml(product.image || "/images/product1.jpg")}" alt="${CartStore.escapeHtml(product.name)}">
            </div>

            <div class="product-detail-info">
                <p class="product-category">${CartStore.escapeHtml(product.categoryLabel)}</p>
                <h1>${CartStore.escapeHtml(product.name)}</h1>
                <p class="detail-price">${CartStore.formatPrice(product.price)}</p>
                <div class="detail-divider"></div>

                <h5>PRODUCT DETAILS</h5>

                <div class="mb-3">
                    <label for="sizeSelect" class="form-label">SELECT SIZE</label>
                    <select id="sizeSelect" class="form-select size-selector">
                        ${sizeOptions}
                    </select>
                </div>

                <div class="mb-3">
                    <label for="quantityInput" class="form-label">QUANTITY</label>
                    <input type="number" id="quantityInput" class="form-control quantity-input" value="1" min="1" max="99">
                </div>

                <button type="button" id="detail-add-btn" class="detail-cart-btn">ADD TO CART</button>

                <div class="product-extra-info">
                    <p><i class="fa-solid fa-truck"></i> Free standard shipping on orders over ${CartStore.formatPrice(CartStore.FREE_SHIPPING_THRESHOLD)}</p>
                    <p><i class="fa-solid fa-rotate-left"></i> Easy 7-day return and exchange policy</p>
                </div>
            </div>

            <section class="product-description">
                <h2>PRODUCT DESCRIPTION</h2>
                <p>${CartStore.escapeHtml(product.description)}</p>
            </section>
        </div>
    `;

    const addButton = document.getElementById("detail-add-btn");
    const sizeSelect = document.getElementById("sizeSelect");
    const qtyInput = document.getElementById("quantityInput");

    addButton.addEventListener("click", function () {
        const selectedSize = sizeSelect.value;
        const quantity = Math.min(Math.max(parseInt(qtyInput.value, 10) || 1, 1), 99);
        qtyInput.value = quantity;

        CartStore.addToCart(product, quantity, selectedSize);

        addButton.textContent = "ADDED TO CART";
        addButton.disabled = true;
        setTimeout(function () {
            addButton.textContent = "ADD TO CART";
            addButton.disabled = false;
        }, 900);
    });
}

async function initProductDetailPage() {
    const container = document.getElementById("product-detail-root");
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    let productId = params.get("id");

    // Also support clean path /product/<id>
    if (!productId && window.location.pathname.startsWith("/product/")) {
        productId = window.location.pathname.slice("/product/".length);
    }

    if (!productId) {
        container.innerHTML = `
            <div class="empty-cart-state">
                <h2>Product not found</h2>
                <p>No product ID was provided.</p>
                <a href="/index.html" class="hero-btn">BACK TO SHOP</a>
            </div>
        `;
        return;
    }

    container.innerHTML = `<p class="grid-status">Loading product...</p>`;

    try {
        const product = await ApiClient.apiFetch(`/products/${encodeURIComponent(productId)}`);
        renderProductDetail(product);
    } catch (err) {
        console.error(err);
        container.innerHTML = `
            <div class="empty-cart-state">
                <h2>${err.status === 404 || err.status === 400 ? "Product not found" : "Error loading product"}</h2>
                <p>${CartStore.escapeHtml(err.message)}</p>
                <a href="/index.html" class="hero-btn">BACK TO SHOP</a>
            </div>
        `;
    }
}

document.addEventListener("DOMContentLoaded", function () {
    initHomePage();
    initProductDetailPage();
});
