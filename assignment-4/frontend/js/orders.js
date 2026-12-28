// ==================================================
// ASSIGNMENT 4: CUSTOMER ORDER HISTORY PAGE
// Calls protected GET /api/orders with JWT token.
// ==================================================

async function loadOrders() {
    const status = document.getElementById("orders-status");
    const list = document.getElementById("orders-list");
    if (!status || !list) return;

    if (!ApiClient.isLoggedIn()) {
        list.hidden = true;
        status.hidden = false;
        status.className = "empty-cart-state";
        status.innerHTML = `
            <h2>Sign in to view your orders</h2>
            <p>Your order history is protected and tied to your user account.</p>
            <a href="/login.html?redirect=orders.html" class="hero-btn">SIGN IN</a>
        `;
        return;
    }

    status.hidden = false;
    status.className = "grid-status";
    status.textContent = "Loading your orders...";

    try {
        const orders = await ApiClient.apiFetch("/orders");

        if (!orders || orders.length === 0) {
            list.hidden = true;
            status.className = "empty-cart-state";
            status.innerHTML = `
                <h2>No orders yet</h2>
                <p>When you place an order at checkout, it will appear here.</p>
                <a href="/index.html#products" class="hero-btn">BROWSE PRODUCTS</a>
            `;
            return;
        }

        status.hidden = true;
        list.hidden = false;

        list.innerHTML = orders.map(function (order) {
            const dateStr = new Date(order.createdAt).toLocaleDateString("en-PK", {
                year: "numeric",
                month: "short",
                day: "numeric"
            });

            const rows = order.items.map(function (item) {
                return `
                    <li>
                        <span>${CartStore.escapeHtml(item.name)} (${CartStore.escapeHtml(item.size)}) &times; ${item.quantity}</span>
                        <span>${CartStore.formatPrice(item.price * item.quantity)}</span>
                    </li>
                `;
            }).join("");

            return `
                <article class="order-card">
                    <div class="order-card-head">
                        <div>
                            <h2>Order #${CartStore.escapeHtml(order._id.slice(-8).toUpperCase())}</h2>
                            <p class="order-meta">Placed on ${CartStore.escapeHtml(dateStr)}</p>
                        </div>
                        <span class="order-status-badge status-${CartStore.escapeHtml(order.status)}">${CartStore.escapeHtml(order.status)}</span>
                    </div>
                    <ul class="order-items-list">${rows}</ul>
                    <div class="order-card-foot">
                        <span>Ship to: ${CartStore.escapeHtml(order.shippingInfo.address)}</span>
                        <strong>Total: ${CartStore.formatPrice(order.total)}</strong>
                    </div>
                </article>
            `;
        }).join("");
    } catch (err) {
        if (err.status === 401) {
            ApiClient.clearAuth();
            CartStore.updateAuthNav();
            loadOrders();
            return;
        }
        status.className = "grid-status grid-error";
        status.textContent = err.message || "Could not load your orders.";
    }
}

document.addEventListener("DOMContentLoaded", loadOrders);
