# Final Exam — Fashion Store (SSR E-Commerce)

- **Student Name:** Abdullah
- **Roll Number:** FA24-BCS-160
- **Stack:** Node.js, Express 5, EJS (SSR), MongoDB, Mongoose 9, `dotenv`, `express-session`, `connect-flash`

## Roll-Number Constants

- `N` = `60` (last 2 digits of `FA24-BCS-160`)
- `P` = `(60 % 5) + 8` = **`8`** (seed product count)
- `Q` = `(60 % 5) + 3` = **`3`** (maximum quantity per product in cart)
- `T` = `60 * 100` = **`6000`** (free shipping threshold in Rs.)

## Setup & Run Commands

1. Ensure MongoDB is running locally on port `27017`.
2. Copy `.env.example` to `.env` and fill in `PORT`, `MONGO_URI`, and `SESSION_SECRET`.
3. Install dependencies, seed products, and start the server:

```powershell
cd final
npm install
npm run seed
npm start
```

Open **http://localhost:3000**.

## Routes

- `GET /` — Lists all products from MongoDB (2-decimal prices; empty state if none).
- `GET /products/:id` — Product detail page with stock status (`In stock` / `Out of stock`); 404 on invalid/missing ID.
- `GET /cart` — Session cart loaded with a single `$in` query, server-side totals, free shipping if subtotal >= Rs. 6,000 (else Rs. 200), prunes deleted products.
- `POST /cart/add/:id` — Adds product to session cart (PRG redirect), validates existence/stock, caps at `min(Q, stock)`.
- `POST /cart/update/:id` — Updates quantity (same cap; `<= 0` removes item).
- `POST /cart/remove/:id` — Removes item from cart.
- `POST /cart/clear` — Clears the entire cart.

## Files Added / Changed

- `app.js` — Express server, MongoDB connection, session/flash, middleware pipeline, routes, 404 & 500 handlers.
- `seed.js` — Idempotent seeder clearing and inserting `P = 8` products.
- `models/Product.js` — Mongoose schema with `name`, `price`, `category` enum, `image`, `description`, `stock`, `timestamps`.
- `middlewares/requestLogger.js` — Custom logger (method, URL, status, duration ms on `finish`).
- `middlewares/locals.js` — Sets `res.locals.cartCount` and `res.locals.flash`.
- `middlewares/errorHandler.js` — 4-argument centralized error middleware rendering `views/500.ejs`.
- `routes/products.js` — `GET /` and `GET /products/:id`.
- `routes/cart.js` — `GET /cart`, `POST /cart/add/:id`, `POST /cart/update/:id`, `POST /cart/remove/:id`, `POST /cart/clear`.
- `views/` — `index.ejs`, `product.ejs`, `cart.ejs`, `404.ejs`, `500.ejs`, `partials/header.ejs`, `partials/footer.ejs`.
- `public/css/style.css` — Preserved Assignment 2 styling + cart/flash/404/500 styles.
- `public/images/` — Logo, hero banner, and product images.
- `.env.example`, `.gitignore`, `package.json`.

## AI Tools Used

- Used an AI coding assistant to structure and implement the Express/EJS SSR app, Mongoose schema/seeder, session cart logic, middlewares, and documentation on top of the Assignment 2 baseline.
