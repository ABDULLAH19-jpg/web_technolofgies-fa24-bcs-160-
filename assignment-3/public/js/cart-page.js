// ==================================================
// ASSIGNMENT 3: CART PAGE & REGEX CHECKOUT VALIDATION
// Renders /cart items with map()/filter()/reduce() and
// validates checkout form with regular expressions
// (Lecture 14).
// ==================================================

const REGEX_PATTERNS = {
    // Starts with a letter; allows letters, spaces, apostrophes, dots, hyphens (3-60 chars)
    name: /^[A-Za-z][A-Za-z\s'.-]{2,59}$/,

    // Standard email format: local@domain.tld
    email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,

    // Pakistani mobile (03001234567, 0300-1234567, +923001234567) or international (+1234567890)
    phone: /^(?:\+92|0)3\d{2}[-\s]?\d{7}$|^\+[1-9]\d{9,14}$/,

    // Street address: at least 10 valid address characters
    address: /^[A-Za-z0-9\s,./#'-]{10,200}$/
};

const ERROR_MESSAGES = {
    name: "Enter a valid full name (at least 3 letters, no numbers).",
    email: "Enter a valid email address (for example, name@example.com).",
    phone: "Enter a valid phone number (for example, 0300-1234567 or +923001234567).",
    address: "Enter a complete delivery address (at least 10 characters)."
};

function renderCartPage() {
    const itemsContainer = document.getElementById("cart-items");
    const emptyState = document.getElementById("empty-cart-state");
    const cartLayout = document.getElementById("cart-layout");
    const subtotalEl = document.getElementById("summary-subtotal");
    const shippingEl = document.getElementById("summary-shipping");
    const totalEl = document.getElementById("summary-total");
    const itemCountEl = document.getElementById("summary-item-count");
    const shippingNoteEl = document.getElementById("shipping-note");
    const checkoutBtn = document.getElementById("checkout-submit-btn");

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
        if (checkoutBtn) checkoutBtn.disabled = true;
        return;
    }

    emptyState.hidden = true;
    cartLayout.hidden = false;
    if (checkoutBtn) checkoutBtn.disabled = false;

    // Render cart rows dynamically using Array.prototype.map()
    itemsContainer.innerHTML = items.map(function (item) {
        const key = CartStore.escapeHtml(item.key);
        const name = CartStore.escapeHtml(item.name);
        const size = CartStore.escapeHtml(item.size);
        const image = CartStore.escapeHtml(item.image);
        const lineTotal = item.price * item.quantity;

        return `
            <div class="cart-item-row" data-key="${key}">
                <a href="/product/${item.id}" class="cart-item-thumb">
                    <img src="${image}" alt="${name}">
                </a>

                <div class="cart-item-meta">
                    <h3><a href="/product/${item.id}">${name}</a></h3>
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

    // Update running summary totals computed via reduce()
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
            if (!Number.isFinite(value) || value < 1) {
                CartStore.updateCartQuantity(row.dataset.key, 1);
            } else {
                CartStore.updateCartQuantity(row.dataset.key, value);
            }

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

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        submittedOnce = true;
        formError.textContent = "";

        if (CartStore.getCartCount() === 0) {
            formError.textContent = "Your cart is empty. Add at least one item before placing an order.";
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

        const customerName = document.getElementById("checkout-name").value.trim();
        const customerEmail = document.getElementById("checkout-email").value.trim();
        const customerPhone = document.getElementById("checkout-phone").value.trim();
        const customerAddress = document.getElementById("checkout-address").value.trim();
        const count = CartStore.getCartCount();
        const subtotal = CartStore.getCartSubtotal();
        const total = subtotal + CartStore.getShippingFee(subtotal);
        const orderRef = "FS-" + String(Date.now()).slice(-6);

        CartStore.clearCart();
        renderCartPage();

        const emptyState = document.getElementById("empty-cart-state");
        if (emptyState) emptyState.hidden = true;

        confirmation.hidden = false;
        confirmation.innerHTML = `
            <div class="confirmation-icon"><i class="fa-solid fa-circle-check"></i></div>
            <h2>Order Confirmed</h2>
            <p>Thank you, <strong>${CartStore.escapeHtml(customerName)}</strong>. Your client-side demo order <strong>${orderRef}</strong> has been validated and recorded.</p>
            <dl class="confirmation-details">
                <div><dt>Items</dt><dd>${count}</dd></div>
                <div><dt>Total</dt><dd>${CartStore.formatPrice(total)}</dd></div>
                <div><dt>Email</dt><dd>${CartStore.escapeHtml(customerEmail)}</dd></div>
                <div><dt>Phone</dt><dd>${CartStore.escapeHtml(customerPhone)}</dd></div>
                <div><dt>Address</dt><dd>${CartStore.escapeHtml(customerAddress)}</dd></div>
            </dl>
            <a href="/" class="hero-btn">CONTINUE SHOPPING</a>
        `;

        form.reset();
        fieldNames.forEach(function (fieldName) {
            const input = document.getElementById(`checkout-${fieldName}`);
            if (input) input.classList.remove("is-valid", "is-invalid");
        });
    });
}

document.addEventListener("DOMContentLoaded", function () {
    renderCartPage();
    initCartEvents();
    initCheckoutForm();
});
