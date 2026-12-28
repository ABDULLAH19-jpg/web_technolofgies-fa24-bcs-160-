// ==================================================
// ASSIGNMENT 4: LOGIN & REGISTER API INTEGRATION
// Calls POST /api/auth/login and /api/auth/register
// ==================================================

const AUTH_REGEX = {
    name: /^[A-Za-z][A-Za-z\s'.-]{2,59}$/,
    email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
};

const MIN_PASSWORD_LEN = 8;

function getSafeRedirectTarget() {
    const params = new URLSearchParams(window.location.search);
    const target = params.get("redirect") || "";
    const allowed = ["index.html", "cart.html", "orders.html"];
    return allowed.includes(target) ? `/${target}` : "/index.html";
}

function setFieldState(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (!input || !errorEl) return true;

    const valid = !message;
    input.classList.toggle("is-invalid", !valid);
    input.classList.toggle("is-valid", valid);
    input.setAttribute("aria-invalid", String(!valid));
    errorEl.textContent = message || "";
    return valid;
}

function showAuthBanner(message) {
    const alert = document.getElementById("auth-error-banner");
    if (!alert) return;
    alert.hidden = !message;
    alert.textContent = message || "";
}

function initPasswordToggles() {
    document.querySelectorAll(".password-toggle-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const target = document.getElementById(btn.dataset.target);
            const icon = btn.querySelector("i");
            if (!target) return;

            const isHidden = target.type === "password";
            target.type = isHidden ? "text" : "password";
            btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
            if (icon) {
                icon.classList.toggle("fa-eye", !isHidden);
                icon.classList.toggle("fa-eye-slash", isHidden);
            }
        });
    });
}

function initLoginForm() {
    const form = document.getElementById("login-form");
    const submitBtn = document.getElementById("login-submit-btn");
    if (!form) return;

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        showAuthBanner("");

        const email = document.getElementById("auth-email").value.trim().toLowerCase();
        const password = document.getElementById("auth-password").value;

        const emailOk = setFieldState(
            "auth-email",
            "error-auth-email",
            AUTH_REGEX.email.test(email) ? "" : "Enter a valid email address."
        );
        const passwordOk = setFieldState(
            "auth-password",
            "error-auth-password",
            password.length > 0 ? "" : "Password is required."
        );

        if (!emailOk || !passwordOk) return;

        submitBtn.disabled = true;
        submitBtn.textContent = "SIGNING IN...";

        try {
            const data = await ApiClient.apiFetch("/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password })
            });

            ApiClient.saveAuth(data.token, data.user);
            window.location.href = getSafeRedirectTarget();
        } catch (err) {
            showAuthBanner(err.message || "Login failed. Please try again.");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "SIGN IN";
        }
    });
}

function initRegisterForm() {
    const form = document.getElementById("register-form");
    const submitBtn = document.getElementById("register-submit-btn");
    if (!form) return;

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        showAuthBanner("");

        const name = document.getElementById("auth-name").value.trim();
        const email = document.getElementById("auth-email").value.trim().toLowerCase();
        const password = document.getElementById("auth-password").value;
        const confirmPassword = document.getElementById("auth-confirm-password").value;

        const nameOk = setFieldState(
            "auth-name",
            "error-auth-name",
            AUTH_REGEX.name.test(name) ? "" : "Enter a valid full name (at least 3 letters, no numbers)."
        );
        const emailOk = setFieldState(
            "auth-email",
            "error-auth-email",
            AUTH_REGEX.email.test(email) ? "" : "Enter a valid email address."
        );
        const passwordOk = setFieldState(
            "auth-password",
            "error-auth-password",
            password.length >= MIN_PASSWORD_LEN
                ? ""
                : `Password must be at least ${MIN_PASSWORD_LEN} characters long.`
        );
        const confirmOk = setFieldState(
            "auth-confirm-password",
            "error-auth-confirm-password",
            confirmPassword === password && confirmPassword.length > 0
                ? ""
                : "Passwords do not match."
        );

        if (!nameOk || !emailOk || !passwordOk || !confirmOk) return;

        submitBtn.disabled = true;
        submitBtn.textContent = "CREATING ACCOUNT...";

        try {
            const data = await ApiClient.apiFetch("/auth/register", {
                method: "POST",
                body: JSON.stringify({ name, email, password })
            });

            ApiClient.saveAuth(data.token, data.user);
            window.location.href = getSafeRedirectTarget();
        } catch (err) {
            showAuthBanner(err.message || "Registration failed. Please try again.");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "CREATE ACCOUNT";
        }
    });
}

document.addEventListener("DOMContentLoaded", function () {
    initPasswordToggles();
    initLoginForm();
    initRegisterForm();
});
