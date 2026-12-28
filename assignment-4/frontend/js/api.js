// ==================================================
// ASSIGNMENT 4: SHARED API & AUTH CLIENT HELPERS
// All requests go to the real Express + MongoDB API.
// ==================================================

const API_BASE_URL = "/api";
const TOKEN_STORAGE_KEY = "fashionStoreA4Token";
const USER_STORAGE_KEY = "fashionStoreA4User";

function getToken() {
    try {
        return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
        return null;
    }
}

function getCurrentUser() {
    try {
        const raw = localStorage.getItem(USER_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function saveAuth(token, user) {
    try {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } catch (err) {
        console.warn("Could not save auth session:", err);
    }
}

function clearAuth() {
    try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
    } catch (err) {
        console.warn("Could not clear auth session:", err);
    }
}

function isLoggedIn() {
    return Boolean(getToken() && getCurrentUser());
}

// Fetch wrapper that attaches Authorization: Bearer <token> and parses JSON errors
async function apiFetch(endpoint, options = {}) {
    const token = getToken();
    const headers = Object.assign({}, options.headers || {});

    if (options.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
        ? await response.json()
        : null;

    if (!response.ok) {
        const message = (data && data.error) || `Request failed (${response.status})`;
        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
}

window.ApiClient = {
    API_BASE_URL,
    getToken,
    getCurrentUser,
    saveAuth,
    clearAuth,
    isLoggedIn,
    apiFetch
};
