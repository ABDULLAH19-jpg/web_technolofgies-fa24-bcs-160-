// ==================================================
// ASSIGNMENT 3: DYNAMIC PRODUCT LOADING (FETCH API)
// Loads /products.json via fetch() (Lecture 15) and
// renders the storefront grid + product detail view.
// ==================================================

let allProducts = [];
let sortOrder = "default"; // "default" | "asc" | "desc"

async function fetchProducts() {
    const response = await fetch("/products.json");

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to load /products.json`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
        throw new Error("Invalid format: products.json must contain an array.");
    }

    return data;
}

// --------------------------------------------------
// HOME PAGE (/)
// --------------------------------------------------

function getFilteredProducts() {
    const searchInput = document.getElementById("product-search");
    const checkedCategory = document.querySelector('input[name="category"]:checked');

    const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const category = checkedCategory ? checkedCategory.value : "all";

    // Filter using Array.prototype.filter()
    let list = allProducts.filter(function (product) {
        const matchesSearch = product.name.toLowerCase().includes(query) ||
            product.categoryLabel.toLowerCase().includes(query);
        const matchesCategory = category === "all" || product.category === category;
        return matchesSearch && matchesCategory;
    });

    // Sort a shallow copy so the original fetched order stays intact
    if (sortOrder === "asc") {
        list = list.slice().sort(function (a, b) {
            return a.price - b.price;
        });
    } else if (sortOrder === "desc") {
        list = list.slice().sort(function (a, b) {
            return b.price - a.price;
        });
    }

    return list;
}

function renderProductGrid() {
    const grid = document.getElementById("product-grid");
    const status = document.getElementById("grid-status");
    if (!grid || !status) return;

    const products = getFilteredProducts();

    if (products.length === 0) {
        grid.innerHTML = "";
        grid.hidden = true;
        status.hidden = false;
        status.className = "grid-status";
        status.textContent = "No matching products found.";
        return;
    }

    status.hidden = true;
    grid.hidden = false;

    // Render cards dynamically from JSON using Array.prototype.map()
    grid.innerHTML = products.map(function (product) {
        const name = CartStore.escapeHtml(product.name);
        const image = CartStore.escapeHtml(product.image);
        const price = CartStore.formatPrice(product.price);
        const category = CartStore.escapeHtml(product.category);

        return `
            <div class="col" data-category="${category}">
                <div class="product-card">
                    <a href="/product/${product.id}">
                        <img src="${image}" alt="${name}" loading="lazy">
                    </a>
                    <div class="product-info">
                        <h5><a href="/product/${product.id}" class="product-title-link">${name}</a></h5>
                        <p>${price}</p>
                        <button type="button" class="product-btn add-to-cart-btn" data-id="${product.id}">
                            ADD TO CART
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

function initHomePage() {
    const grid = document.getElementById("product-grid");
    const status = document.getElementById("grid-status");
    const searchInput = document.getElementById("product-search");
    const sortButton = document.getElementById("sort-price");
    const categoryInputs = document.querySelectorAll('input[name="category"]');

    if (!grid || !status) return;

    // Event delegation: one listener handles every dynamically rendered Add to Cart button
    grid.addEventListener("click", function (event) {
        const button = event.target.closest(".add-to-cart-btn");
        if (!button) return;

        const productId = Number(button.dataset.id);
        const product = allProducts.find(function (item) {
            return item.id === productId;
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
        searchInput.addEventListener("input", renderProductGrid);
    }

    categoryInputs.forEach(function (input) {
        input.addEventListener("change", renderProductGrid);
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
            renderProductGrid();
        });
    }

    status.hidden = false;
    status.className = "grid-status";
    status.textContent = "Loading products...";

    fetchProducts()
        .then(function (data) {
            allProducts = data;
            renderProductGrid();
        })
        .catch(function (error) {
            console.error(error);
            grid.hidden = true;
            status.hidden = false;
            status.className = "grid-status grid-error";
            status.textContent = "Could not load /products.json from the Express server.";
        });
}

// --------------------------------------------------
// PRODUCT DETAIL PAGE (/product or /product/:id)
// --------------------------------------------------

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
                <img src="${CartStore.escapeHtml(product.image)}" alt="${CartStore.escapeHtml(product.name)}">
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

function initProductDetailPage() {
    const container = document.getElementById("product-detail-root");
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const idParam = Number(container.dataset.productId || params.get("id")) || 1;

    container.innerHTML = `<p class="grid-status">Loading product...</p>`;

    fetchProducts()
        .then(function (data) {
            allProducts = data;
            const product = data.find(function (item) {
                return item.id === idParam;
            });

            if (!product) {
                container.innerHTML = `
                    <div class="empty-cart-state">
                        <h2>Product not found</h2>
                        <p>The product you requested does not exist in products.json.</p>
                        <a href="/" class="hero-btn">BACK TO SHOP</a>
                    </div>
                `;
                return;
            }

            renderProductDetail(product);
        })
        .catch(function (error) {
            console.error(error);
            container.innerHTML = `
                <p class="grid-status grid-error">
                    Could not load /products.json from the Express server.
                </p>
            `;
        });
}

document.addEventListener("DOMContentLoaded", function () {
    initHomePage();
    initProductDetailPage();
});
