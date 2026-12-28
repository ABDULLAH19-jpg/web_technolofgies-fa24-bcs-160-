# Fashion Store Backend (Assignment 4)

Node.js + Express 5 + MongoDB + Mongoose REST API backend.

## Database Expected

- **Database:** MongoDB (local default: `mongodb://127.0.0.1:27017/fashion-store-a4`)
- **ODM:** Mongoose (`models/Product.js`, `models/User.js`, `models/Order.js`)
- Make sure MongoDB is running before seeding or starting the server.

## How to Run

```powershell
cd assignment-4/server
copy .env.example .env    # only if .env does not exist yet; set JWT_SECRET
npm install
npm run seed              # inserts the 8 sample products into MongoDB
npm run dev               # starts server at http://localhost:4000 (or: npm start)
```

## REST API Endpoints

| Method | Route | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & DB health check |
| `GET` | `/api/products` | Public | List products (`?category=`, `?search=`, `?sort=asc\|desc`) |
| `GET` | `/api/products/:id` | Public | Get one product by MongoDB `_id` |
| `POST` | `/api/auth/register` | Public | Register a user (`bcryptjs` hash), returns `{ token, user }` |
| `POST` | `/api/auth/login` | Public | Log in, returns `{ token, user }` |
| `GET` | `/api/auth/me` | JWT | Validate token & get current user |
| `POST` | `/api/orders` | JWT | Place an order (server computes prices & total from MongoDB) |
| `GET` | `/api/orders` | JWT | Get the logged-in user's own orders |

Send the JWT in the `Authorization: Bearer <token>` header (also accepts `x-auth-token: <token>`).
