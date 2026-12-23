# Mercato — Full-Stack Shopping Cart App (React + Express)

A responsive full-stack shopping cart application built from scratch using **React (Vite)** on the frontend and **Express.js** on the backend.

- **Product source:** `https://dummyjson.com/products` (proxied and cached exclusively by the Express server — React never calls DummyJSON directly).
- **Cart persistence:** Saved automatically to `server/data/cart.json` so your cart survives server restarts.
- **API keys / credentials:** DummyJSON is a public API and requires **no API key, login, or secret credentials**. Configuration lives in `.env` files (included in both `server/` and `client/`).

---

## Folder Structure

```text
shopping-cart-app/
├── README.md
├── server/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── products.routes.js
│   │   └── cart.routes.js
│   ├── services/
│   │   ├── productService.js
│   │   └── cartService.js
│   └── data/
│       └── cart.json                (auto-created on first cart write)
└── client/
    ├── .env
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── apiClient.js
        ├── hooks/
        │   └── useDebounce.js
        └── components/
            ├── Header.jsx
            ├── HeroBanner.jsx
            ├── ProductGrid.jsx
            ├── ProductCard.jsx
            ├── ProductModal.jsx
            ├── CartDrawer.jsx
            ├── CartSummary.jsx
            └── Toast.jsx
```

---

## Backend APIs

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/products` | Get all products (supports `?limit=30&skip=0&category=...`) |
| `GET` | `/products/:id` | Get single product details by ID |
| `GET` | `/products/search?q=phone` | Search products by keyword |
| `POST` | `/cart` | Add an item (`{ "productId": 1, "quantity": 2 }`) |
| `GET` | `/cart` | Show all items in the cart |
| `PUT` | `/cart/:id` | Update item quantity (`{ "quantity": 3 }`) |
| `DELETE` | `/cart/:id` | Delete a single item from the cart |
| `DELETE` | `/cart/` | Clear the entire cart |
| `GET` | `/cart/summary` | Get cart summary (items, subtotal, savings, shipping, tax, total) |

---

## Environment Configuration (`.env`)

### `server/.env`
```env
PORT=5000
DUMMYJSON_API_URL=https://dummyjson.com
CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
CACHE_TTL_MS=300000
TAX_RATE=0.08
FREE_SHIPPING_THRESHOLD=100
FLAT_SHIPPING_FEE=9.99
```

### `client/.env`
```env
VITE_API_URL=http://localhost:5000
```

---

## Run Locally (Two Terminals)

### Terminal 1 — Express Backend
```bash
cd server
npm install
npm run dev
```
Runs at `http://localhost:5000`.

### Terminal 2 — React Frontend
```bash
cd client
npm install
npm run dev
```
Runs at `http://localhost:5173`.
