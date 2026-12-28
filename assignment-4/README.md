# Assignment 4 — A Real Backend: API, Database, and Login

Same reference site as Assignment 2 (Fashion Store).

## Overview

Replaces the static `products.json` from Assignment 3 with a real **Node.js + Express + MongoDB (Mongoose)** REST API backend, real **user accounts** with `bcryptjs` password hashing, and **JWT token authentication** protecting order placement and order history.

## Folder Structure

```text
assignment-4/
├── server/                     # Express + Mongoose REST API
│   ├── config/db.js            # MongoDB connection
│   ├── middlewares/            # logger, JWT auth guard, centralized error handler
│   ├── models/                 # Mongoose schemas: Product, User, Order
│   ├── routes/                 # products, auth, orders
│   ├── seed.js                 # Seeds 8 products into MongoDB
│   ├── server.js               # Entry point (serves API + frontend/)
│   ├── .env.example
│   ├── package.json
│   └── README.md
├── frontend/                   # Updated storefront calling /api/* via fetch()
│   ├── index.html              # Home / product grid (GET /api/products)
│   ├── product.html            # Product detail (GET /api/products/:id)
│   ├── cart.html               # Cart & protected checkout (POST /api/orders)
│   ├── login.html              # Login (POST /api/auth/login)
│   ├── register.html           # Register (POST /api/auth/register)
│   ├── orders.html             # Order history (GET /api/orders)
│   ├── css/style.css
│   ├── images/
│   └── js/                     # api.js, cart.js, products.js, cart-page.js, auth.js, orders.js
└── README.md
```

## Quick Start

1. Make sure **MongoDB** is running locally on port `27017` (or update `MONGO_URI` in `server/.env`).
2. Install, seed, and run:
   ```powershell
   cd assignment-4/server
   npm install
   npm run seed
   npm run dev
   ```
3. Open **http://localhost:4000** in your browser.

## Deliverables Note

- Add your completion PDF inside `assignment-4/` containing screenshots of a successful API call in the browser Network tab or Postman / Thunder Client (for example, `GET /api/products`, `POST /api/auth/login`, and `POST /api/orders`).
