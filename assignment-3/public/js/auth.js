// ==================================================
// AUTH PAGES: CLIENT-SIDE REGEX VALIDATION &
// PASSWORD VISIBILITY TOGGLE
// ==================================================

const AUTH_REGEX = {
    name: /^[A-Za-z][A-Za-z\s'.-]{2,59}$/,
    email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
};

const MIN_PASSWORD_LEN = 8;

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
    if (!form) return;

    form.addEventListener("submit", function (event) {
        const emailVal = document.getElementById("auth-email").value.trim();
        const passwordVal = document.getElementById("auth-password").value;

        const emailOk = setFieldState(
            "auth-email",
            "error-auth-email",
            AUTH_REGEX.email.test(emailVal) ? "" : "Enter a valid email address."
        );

        const passwordOk = setFieldState(
            "auth-password",
            "error-auth-password",
            passwordVal.length >= MIN_PASSWORD_LEN
                ? ""
                : `Password must be at least ${MIN_PASSWORD_LEN} characters long.`
        );

        if (!emailOk || !passwordOk) {
            event.preventDefault();
            const firstInvalid = form.querySelector(".is-invalid");
            if (firstInvalid) firstInvalid.focus();
        }
    });
}

function initRegisterForm() {
    const form = document.getElementById("register-form");
    if (!form) return;

    form.addEventListener("submit", function (event) {
        const nameVal = document.getElementById("auth-name").value.trim();
        const emailVal = document.getElementById("auth-email").value.trim();
        const passwordVal = document.getElementById("auth-password").value;
        const confirmVal = document.getElementById("auth-confirm-password").value;

        const nameOk = setFieldState(
            "auth-name",
            "error-auth-name",
            AUTH_REGEX.name.test(nameVal)
                ? ""
                : "Enter a valid full name (at least 3 letters, no numbers)."
        );

        const emailOk = setFieldState(
            "auth-email",
            "error-auth-email",
            AUTH_REGEX.email.test(emailVal) ? "" : "Enter a valid email address."
        );

        const passwordOk = setFieldState(
            "auth-password",
            "error-auth-password",
            passwordVal.length >= MIN_PASSWORD_LEN
                ? ""
                : `Password must be at least ${MIN_PASSWORD_LEN} characters long.`
        );

        const confirmOk = setFieldState(
            "auth-confirm-password",
            "error-auth-confirm-password",
            confirmVal === passwordVal && confirmVal.length > 0
                ? ""
                : "Passwords do not match."
        );

        if (!nameOk || !emailOk || !passwordOk || !confirmOk) {
            event.preventDefault();
            const firstInvalid = form.querySelector(".is-invalid");
            if (firstInvalid) firstInvalid.focus();
        }
    });
}

document.addEventListener("DOMContentLoaded", function () {
    initPasswordToggles();
    initLoginForm();
    initRegisterForm();
});
