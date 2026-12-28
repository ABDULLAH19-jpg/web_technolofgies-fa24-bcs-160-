// ==================================================
// ASSIGNMENT 4: CART PAGE & PROTECTED ORDER CHECKOUT
// Renders cart with map()/filter()/reduce(), checks
// regex validation, and sends POST /api/orders with
// the logged-in user's JWT token.
// ==================================================

const REGEX_PATTERNS = {
    name: /^[A-Za-z][A-Za-z\s'.-]{2,59}$/,
    email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
    phone: /^(?:\+92|0)3\d{2}[-\s]?\d{7}$|^\+[1-9]\d{9,14}$/,
    address: /^[A-Za-z0-9\s,./#'-]{10,200}$/
};

const ERROR_MESSAGES = {
    name: "Enter a valid full name (at least 3 letters, no numbers).",
    email: "Enter a valid email address (for example, name@example.com).",
    phone: "Enter a valid phone number (for example, 0300-1234567 or +923001234567).",
    address: "Enter a complete delivery address (at least 10 characters)."
};

function renderAuthNotice() {
    const authBanner = document.getElementById("checkout-auth-banner");
    const checkoutBtn = document.getElementById("checkout-submit-btn");
    const nameInput = document.getElementById("checkout-name");
    const emailInput = document.getElementById("checkout-email");
    if (!authBanner) return;

    const user = ApiClient.getCurrentUser();
    if (ApiClient.isLoggedIn() && user) {
        authBanner.hidden = true;
        if (nameInput && !nameInput.value) nameInput.value = user.name || "";
        if (emailInput && !emailInput.value) emailInput.value = user.email || "";
        if (checkoutBtn) checkoutBtn.disabled = CartStore.getCartCount() === 0;
    } else {
        authBanner.hidden = false;
        authBanner.innerHTML = `
            <p>Please <a href="/login.html?redirect=cart.html">sign in</a> or <a href="/register.html?redirect=cart.html">create an account</a> to place an order. <code>POST /api/orders</code> is protected by JWT authentication.</p>
        `;
        if (checkoutBtn) checkoutBtn.disabled = true;
    }
}

function renderCartPage() {
    const itemsContainer = document.getElementById("cart-items");
    const emptyState = document.getElementById("empty-cart-state");
    const cartLayout = document.getElementById("cart-layout");
    const subtotalEl = document.getElementById("summary-subtotal");
    const shippingEl = document.getElementById("summary-shipping");
    const totalEl = document.getElementById("summary-total");
    const itemCountEl = document.getElementById("summary-item-count");
    const shippingNoteEl = document.getElementById("shipping-note");

    if (!itemsContainer) return;

    const items = CartStore.getCart();
    const count = CartStore.getCartCount();
    const subtotal = CartStore.getCartSubtotal();
    const shipping = CartStore.getShippingFee(subtotal);
    const total = subtotal + shipping;

    if (items.length === 0) {
        itemsContainer.innerHTML = "";
        emptyState.hidden = false;
        cartLayout.hidden = true;
        return;
    }

    emptyState.hidden = true;
    cartLayout.hidden = false;

    itemsContainer.innerHTML = items.map(function (item) {
        const key = CartStore.escapeHtml(item.key);
        const name = CartStore.escapeHtml(item.name);
        const size = CartStore.escapeHtml(item.size);
        const image = CartStore.escapeHtml(item.image || "/images/product1.jpg");
        const lineTotal = item.price * item.quantity;

        return `
            <div class="cart-item-row" data-key="${key}">
                <a href="/product.html?id=${encodeURIComponent(item.productId)}" class="cart-item-thumb">
                    <img src="${image}" alt="${name}">
                </a>

                <div class="cart-item-meta">
                    <h3><a href="/product.html?id=${encodeURIComponent(item.productId)}">${name}</a></h3>
                    <p class="cart-item-sub">Size: ${size}</p>
                    <p class="cart-item-price">${CartStore.formatPrice(item.price)}</p>
                </div>

                <div class="cart-qty-control" aria-label="Quantity for ${name}">
                    <button type="button" class="qty-btn" data-action="decrease" aria-label="Decrease quantity">&minus;</button>
                    <input type="number" class="qty-value" value="${item.quantity}" min="1" max="99" aria-label="Quantity">
                    <button type="button" class="qty-btn" data-action="increase" aria-label="Increase quantity">+</button>
                </div>

                <div class="cart-item-total">
                    ${CartStore.formatPrice(lineTotal)}
                </div>

                <button type="button" class="cart-remove-btn" data-action="remove" aria-label="Remove ${name}">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        `;
    }).join("");

    itemCountEl.textContent = `${count} ${count === 1 ? "item" : "items"}`;
    subtotalEl.textContent = CartStore.formatPrice(subtotal);
    shippingEl.textContent = shipping === 0 ? "Free" : CartStore.formatPrice(shipping);
    totalEl.textContent = CartStore.formatPrice(total);

    if (shipping === 0) {
        shippingNoteEl.textContent = "Free standard shipping applied.";
    } else {
        const remaining = CartStore.FREE_SHIPPING_THRESHOLD - subtotal;
        shippingNoteEl.textContent = `Add ${CartStore.formatPrice(remaining)} more for free shipping.`;
    }

    renderAuthNotice();
}

function validateField(fieldName) {
    const input = document.getElementById(`checkout-${fieldName}`);
    const errorEl = document.getElementById(`error-${fieldName}`);
    if (!input || !errorEl) return true;

    const value = input.value.trim();
    const isValid = REGEX_PATTERNS[fieldName].test(value);

    input.classList.toggle("is-invalid", !isValid);
    input.classList.toggle("is-valid", isValid);
    input.setAttribute("aria-invalid", String(!isValid));
    errorEl.textContent = isValid ? "" : ERROR_MESSAGES[fieldName];

    return isValid;
}

function initCartEvents() {
    const itemsContainer = document.getElementById("cart-items");
    const clearBtn = document.getElementById("clear-cart-btn");

    if (itemsContainer) {
        itemsContainer.addEventListener("click", function (event) {
            const actionEl = event.target.closest("[data-action]");
            if (!actionEl) return;

            const row = actionEl.closest(".cart-item-row");
            if (!row) return;

            const key = row.dataset.key;
            const action = actionEl.dataset.action;
            const currentItem = CartStore.getCart().find(function (item) {
                return item.key === key;
            });
            if (!currentItem) return;

            if (action === "increase") {
                CartStore.updateCartQuantity(key, currentItem.quantity + 1);
            } else if (action === "decrease") {
                if (currentItem.quantity <= 1) {
                    CartStore.removeFromCart(key);
                } else {
                    CartStore.updateCartQuantity(key, currentItem.quantity - 1);
                }
            } else if (action === "remove") {
                CartStore.removeFromCart(key);
            }

            renderCartPage();
        });

        itemsContainer.addEventListener("change", function (event) {
            if (!event.target.classList.contains("qty-value")) return;

            const row = event.target.closest(".cart-item-row");
            if (!row) return;

            const value = parseInt(event.target.value, 10);
            CartStore.updateCartQuantity(row.dataset.key, !Number.isFinite(value) || value < 1 ? 1 : value);
            renderCartPage();
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener("click", function () {
            CartStore.clearCart();
            renderCartPage();
        });
    }
}

function initCheckoutForm() {
    const form = document.getElementById("checkout-form");
    const confirmation = document.getElementById("order-confirmation");
    const formError = document.getElementById("checkout-form-error");
    const submitBtn = document.getElementById("checkout-submit-btn");
    if (!form || !confirmation) return;

    const fieldNames = ["name", "email", "phone", "address"];
    let submittedOnce = false;

    fieldNames.forEach(function (fieldName) {
        const input = document.getElementById(`checkout-${fieldName}`);
        if (!input) return;

        input.addEventListener("blur", function () {
            if (input.value.trim().length > 0 || submittedOnce) {
                validateField(fieldName);
            }
        });

        input.addEventListener("input", function () {
            if (submittedOnce || input.classList.contains("is-invalid")) {
                validateField(fieldName);
            }
        });
    });

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        submittedOnce = true;
        formError.textContent = "";

        if (!ApiClient.isLoggedIn()) {
            formError.textContent = "Please sign in before placing an order.";
            return;
        }

        if (CartStore.getCartCount() === 0) {
            formError.textContent = "Your cart is empty.";
            return;
        }

        const results = fieldNames.map(function (fieldName) {
            return { fieldName, valid: validateField(fieldName) };
        });

        const firstInvalid = results.find(function (result) {
            return !result.valid;
        });

        if (firstInvalid) {
            formError.textContent = "Please fix the highlighted fields before submitting.";
            const invalidInput = document.getElementById(`checkout-${firstInvalid.fieldName}`);
            if (invalidInput) invalidInput.focus();
            return;
        }

        const payload = {
            items: CartStore.getCart().map(function (item) {
                return {
                    productId: item.productId,
                    quantity: item.quantity,
                    size: item.size
                };
            }),
            shippingInfo: {
                name: document.getElementById("checkout-name").value.trim(),
                email: document.getElementById("checkout-email").value.trim(),
                phone: document.getElementById("checkout-phone").value.trim(),
                address: document.getElementById("checkout-address").value.trim()
            }
        };

        submitBtn.disabled = true;
        submitBtn.textContent = "PLACING ORDER...";

        try {
            const order = await ApiClient.apiFetch("/orders", {
                method: "POST",
                body: JSON.stringify(payload)
            });

            const itemCount = order.items.reduce((sum, it) => sum + it.quantity, 0);

            CartStore.clearCart();
            renderCartPage();

            const emptyState = document.getElementById("empty-cart-state");
            if (emptyState) emptyState.hidden = true;

            confirmation.hidden = false;
            confirmation.innerHTML = `
                <div class="confirmation-icon"><i class="fa-solid fa-circle-check"></i></div>
                <h2>Order Placed</h2>
                <p>Thank you, <strong>${CartStore.escapeHtml(order.shippingInfo.name)}</strong>. Your order has been saved to MongoDB.</p>
                <dl class="confirmation-details">
                    <div><dt>Order ID</dt><dd>${CartStore.escapeHtml(order._id)}</dd></div>
                    <div><dt>Status</dt><dd>${CartStore.escapeHtml(order.status)}</dd></div>
                    <div><dt>Items</dt><dd>${itemCount}</dd></div>
                    <div><dt>Total</dt><dd>${CartStore.formatPrice(order.total)}</dd></div>
                    <div><dt>Phone</dt><dd>${CartStore.escapeHtml(order.shippingInfo.phone)}</dd></div>
                    <div><dt>Address</dt><dd>${CartStore.escapeHtml(order.shippingInfo.address)}</dd></div>
                </dl>
                <div class="confirmation-actions">
                    <a href="/orders.html" class="hero-btn">VIEW MY ORDERS</a>
                    <a href="/index.html" class="back-link">Continue Shopping</a>
                </div>
            `;

            form.reset();
            fieldNames.forEach(function (fieldName) {
                const input = document.getElementById(`checkout-${fieldName}`);
                if (input) input.classList.remove("is-valid", "is-invalid");
            });
        } catch (err) {
            if (err.status === 401) {
                ApiClient.clearAuth();
                CartStore.updateAuthNav();
                renderAuthNotice();
            }
            formError.textContent = err.message || "Could not place order. Please try again.";
        } finally {
            submitBtn.textContent = "PLACE ORDER";
            submitBtn.disabled = !ApiClient.isLoggedIn() || CartStore.getCartCount() === 0;
        }
    });
}

document.addEventListener("DOMContentLoaded", function () {
    renderCartPage();
    initCartEvents();
    initCheckoutForm();
});
