# E-Commerce Web Application

A full-stack online store with product catalog, cart, checkout, order tracking,
and role-based access (Admin / User). Built with React, Node.js/Express, and PostgreSQL.

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios, Context API for auth/cart state
- **Backend:** Node.js, Express, JWT authentication, bcrypt password hashing
- **Database:** PostgreSQL

## Project Structure

```
ecommerce-app/
├── server/                 # Express API
│   ├── config/db.js        # Postgres connection pool
│   ├── models/schema.sql   # Database schema + seed data
│   ├── middleware/auth.js  # JWT auth + role guard
│   ├── controllers/        # Route handler logic
│   ├── routes/             # Express routers
│   ├── server.js           # App entry point
│   ├── .env.example
│   └── package.json
└── client/                 # React app
    ├── src/
    │   ├── api/axios.js
    │   ├── context/         # AuthContext, CartContext
    │   ├── components/      # Navbar, ProductCard, PrivateRoute, AdminRoute
    │   ├── pages/            # Home, Login, Register, Cart, Checkout, Orders, Admin pages
    │   └── App.jsx
    └── package.json
```

## Setup

### 1. Database

Install PostgreSQL, then create the database and load the schema:

```bash
createdb ecommerce
psql -d ecommerce -f server/models/schema.sql
```

This creates the `users`, `products`, `orders`, and `order_items` tables and
seeds a few sample products plus one admin account:

- **Admin login:** `admin@shop.com` / `admin123`

### 2. Backend

```bash
cd server
cp .env.example .env    # edit with your DB credentials + JWT secret
npm install
npm run dev              # starts on http://localhost:5000
```

### 3. Frontend

```bash
cd client
npm install
npm run dev               # starts on http://localhost:5173
```

The frontend is pre-configured (via `vite.config.js` proxy) to send `/api` requests
to `http://localhost:5000`.

## Features

**User**
- Register / log in (JWT-based session)
- Browse product catalog, view product details
- Add to cart, adjust quantities, checkout
- View personal order history + status

**Admin** (everything a user can do, plus)
- Create, edit, delete products
- View all orders across all users
- Update order status (pending → shipped → delivered)

## API Overview

| Method | Route | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Create account |
| POST | /api/auth/login | Public | Log in, get JWT |
| GET | /api/auth/me | Authenticated | Get current user |
| GET | /api/products | Public | List products |
| GET | /api/products/:id | Public | Product detail |
| POST | /api/products | Admin | Create product |
| PUT | /api/products/:id | Admin | Update product |
| DELETE | /api/products/:id | Admin | Delete product |
| POST | /api/orders | Authenticated | Place order (checkout) |
| GET | /api/orders/my | Authenticated | Current user's orders |
| GET | /api/orders | Admin | All orders |
| PUT | /api/orders/:id/status | Admin | Update order status |

## Security notes

- Passwords are hashed with bcrypt, never stored in plain text.
- JWT is verified on every protected route via middleware.
- Role checks (`admin` vs `user`) are enforced server-side, not just hidden in the UI.
- Use your own strong `JWT_SECRET` in production and serve over HTTPS.
