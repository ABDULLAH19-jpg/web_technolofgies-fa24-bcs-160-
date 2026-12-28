// ==================================================
// ASSIGNMENT 4: SHARED IN-MEMORY CART & HEADER SYNC
// Uses map(), filter(), and reduce() on the cart array
// and stores MongoDB product _id strings (never prices
// are trusted on checkout; server recalculates totals).
// ==================================================

const CART_STORAGE_KEY = "fashionStoreA4Cart";
const FREE_SHIPPING_THRESHOLD = 5000;
const STANDARD_SHIPPING_FEE = 250;

let cartItems = loadCartFromStorage();

function loadCartFromStorage() {
    try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        console.warn("Could not read saved cart:", err);
        return [];
    }
}

function saveCartToStorage() {
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (err) {
        console.warn("Could not save cart:", err);
    }
}

function getItemKey(productId, size) {
    return `${productId}::${size || "Standard"}`;
}

function escapeHtml(text) {
    return String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function formatPrice(amount) {
    return "Rs. " + Number(amount || 0).toLocaleString("en-PK");
}

function getCart() {
    return cartItems.slice();
}

function getCartCount() {
    return cartItems.reduce(function (total, item) {
        return total + Number(item.quantity);
    }, 0);
}

function getCartSubtotal() {
    return cartItems.reduce(function (total, item) {
        return total + Number(item.price) * Number(item.quantity);
    }, 0);
}

function getShippingFee(subtotal) {
    if (subtotal === 0) return 0;
    return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

function addToCart(product, quantity = 1, size = "Standard") {
    const productId = String(product._id || product.id);
    const qty = Math.min(Math.max(parseInt(quantity, 10) || 1, 1), 99);
    const key = getItemKey(productId, size);
    const exists = cartItems.some(function (item) {
        return item.key === key;
    });

    if (exists) {
        cartItems = cartItems.map(function (item) {
            if (item.key !== key) return item;
            return {
                ...item,
                quantity: Math.min(item.quantity + qty, 99)
            };
        });
    } else {
        cartItems = cartItems.concat({
            key: key,
            productId: productId,
            name: product.name,
            price: Number(product.price),
            image: product.image || "/images/product1.jpg",
            size: size || "Standard",
            quantity: qty
        });
    }

    saveCartToStorage();
    updateCartBadge();
    showCartToast(`${product.name} added to cart`);
}

function updateCartQuantity(key, newQuantity) {
    const qty = Math.min(Math.max(parseInt(newQuantity, 10) || 1, 1), 99);
    cartItems = cartItems.map(function (item) {
        if (item.key !== key) return item;
        return { ...item, quantity: qty };
    });
    saveCartToStorage();
    updateCartBadge();
}

function removeFromCart(key) {
    cartItems = cartItems.filter(function (item) {
        return item.key !== key;
    });
    saveCartToStorage();
    updateCartBadge();
}

function clearCart() {
    cartItems = [];
    saveCartToStorage();
    updateCartBadge();
}

function updateCartBadge() {
    const count = getCartCount();
    document.querySelectorAll(".cart-count").forEach(function (badge) {
        badge.textContent = count;
        badge.classList.toggle("is-empty", count === 0);
    });
}

function updateAuthNav() {
    const containers = document.querySelectorAll("[data-auth-nav]");
    if (!containers.length || !window.ApiClient) return;

    const loggedIn = window.ApiClient.isLoggedIn();
    const user = window.ApiClient.getCurrentUser();

    containers.forEach(function (container) {
        if (loggedIn && user) {
            const firstName = escapeHtml(String(user.name || "Account").split(" ")[0]);
            container.innerHTML = `
                <a href="/orders.html" class="header-auth-link">Orders</a>
                <button type="button" class="header-auth-link header-logout-btn" id="header-logout-btn">
                    <i class="fa-regular fa-user" aria-hidden="true"></i> Logout (${firstName})
                </button>
            `;
            const logoutBtn = container.querySelector("#header-logout-btn");
            if (logoutBtn) {
                logoutBtn.addEventListener("click", function () {
                    window.ApiClient.clearAuth();
                    window.location.href = "/index.html";
                });
            }
        } else {
            container.innerHTML = `
                <a href="/login.html" class="header-auth-link">
                    <i class="fa-regular fa-user" aria-hidden="true"></i> Login
                </a>
            `;
        }
    });
}

let toastTimer = null;

function showCartToast(message) {
    let toast = document.getElementById("cart-toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "cart-toast";
        toast.className = "cart-toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2200);
}

document.addEventListener("DOMContentLoaded", function () {
    cartItems = loadCartFromStorage();
    updateCartBadge();
    updateAuthNav();
});

window.addEventListener("pageshow", function () {
    cartItems = loadCartFromStorage();
    updateCartBadge();
    updateAuthNav();
});

window.CartStore = {
    getCart,
    getCartCount,
    getCartSubtotal,
    getShippingFee,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    updateCartBadge,
    updateAuthNav,
    formatPrice,
    escapeHtml,
    FREE_SHIPPING_THRESHOLD
};
