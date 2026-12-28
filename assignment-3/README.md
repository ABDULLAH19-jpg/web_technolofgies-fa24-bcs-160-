# Assignment 3 — Interactive Fashion Store (Express + EJS + Plain JS)

Interactive storefront built on Assignment 2 using **Node.js**, **Express**, **EJS**, and **plain JavaScript**:

- **Dynamic products:** Loaded from `/products.json` via the **Fetch API** (`/js/products.js`), with search, category filter, and price sort.
- **In-memory cart + `localStorage`:** Add to cart updates the header `#cart-count` badge; `/cart` renders items, quantity controls, item removal, and running totals using `map()`, `filter()`, and `reduce()`.
- **Checkout validation:** Client-side regular expression validation for name, email, phone, and address.
- **Auth views:** `/auth/login` and `/auth/register` pages ready for backend integration.

## How to Run

```powershell
cd assignment-3
npm install
npm run dev
```

Open **http://localhost:3000**.
