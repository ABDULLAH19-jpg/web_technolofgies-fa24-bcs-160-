// ==================================================
// ASSIGNMENT 3: SHARED IN-MEMORY CART STORE
// Keeps cart state in memory (array) and syncs with
// localStorage so items persist across HTML pages.
// Uses map(), filter(), and reduce() (Lecture 12).
// ==================================================

const CART_STORAGE_KEY = "fashionStoreCart";
const FREE_SHIPPING_THRESHOLD = 5000;
const STANDARD_SHIPPING_FEE = 250;

// In-memory cart array: single source of truth while the page is open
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

// Unique key per product + selected size
function getItemKey(id, size) {
    return `${id}::${size || "Standard"}`;
}

// Escape dynamic text before inserting into HTML
function escapeHtml(text) {
    return String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Format numbers as Pakistani Rupees (e.g. Rs. 8,990)
function formatPrice(amount) {
    return "Rs. " + Number(amount || 0).toLocaleString("en-PK");
}

// Return a shallow copy of the current cart array
function getCart() {
    return cartItems.slice();
}

// Total number of items in the cart using reduce()
function getCartCount() {
    return cartItems.reduce(function (total, item) {
        return total + Number(item.quantity);
    }, 0);
}

// Subtotal price using reduce()
function getCartSubtotal() {
    return cartItems.reduce(function (total, item) {
        return total + Number(item.price) * Number(item.quantity);
    }, 0);
}

// Shipping fee matching the store policy on product.html
function getShippingFee(subtotal) {
    if (subtotal === 0) return 0;
    return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

// Add an item to the in-memory cart (uses map() to increment if present)
function addToCart(product, quantity = 1, size = "Standard") {
    const qty = Math.min(Math.max(parseInt(quantity, 10) || 1, 1), 99);
    const key = getItemKey(product.id, size);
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
            id: Number(product.id),
            name: product.name,
            price: Number(product.price),
            image: product.image,
            size: size || "Standard",
            quantity: qty
        });
    }

    saveCartToStorage();
    updateCartBadge();
    showCartToast(`${product.name} added to cart`);
}

// Update an item's quantity using map()
function updateCartQuantity(key, newQuantity) {
    const qty = Math.min(Math.max(parseInt(newQuantity, 10) || 1, 1), 99);

    cartItems = cartItems.map(function (item) {
        if (item.key !== key) return item;
        return { ...item, quantity: qty };
    });

    saveCartToStorage();
    updateCartBadge();
}

// Remove an item from the cart using filter()
function removeFromCart(key) {
    cartItems = cartItems.filter(function (item) {
        return item.key !== key;
    });

    saveCartToStorage();
    updateCartBadge();
}

// Clear the entire cart
function clearCart() {
    cartItems = [];
    saveCartToStorage();
    updateCartBadge();
}

// Update the visible cart item count in the header (DOM manipulation)
function updateCartBadge() {
    const count = getCartCount();
    const badges = document.querySelectorAll(".cart-count");

    badges.forEach(function (badge) {
        badge.textContent = count;
        badge.classList.toggle("is-empty", count === 0);
    });
}

// Lightweight non-blocking feedback banner when adding an item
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

// Sync badge on initial page load and when returning via browser Back/Forward
document.addEventListener("DOMContentLoaded", function () {
    cartItems = loadCartFromStorage();
    updateCartBadge();
});

window.addEventListener("pageshow", function () {
    cartItems = loadCartFromStorage();
    updateCartBadge();
});

// Expose helpers cleanly for other scripts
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
    formatPrice,
    escapeHtml,
    FREE_SHIPPING_THRESHOLD
};
