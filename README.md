# Candy Thrift — Clothes & Vintage Thrift E-Commerce Store

A full-stack, modern e-commerce application built with **React + Vite**, **Node.js/Express**, and **MongoDB**, featuring Paystack payment integration, JWT authentication, role-based access control, and a complete admin dashboard.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Features](#features)
4. [Getting Started](#getting-started)
   - [Prerequisites](#prerequisites)
   - [Environment Variables](#environment-variables)
   - [Installation](#installation)
   - [Running the App](#running-the-app)
5. [API Reference](#api-reference)
6. [Deployment](#deployment)
7. [Troubleshooting](#troubleshooting)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Redux Toolkit, React Router DOM v6 |
| Styling | Tailwind CSS v3, Lucide React icons |
| State | Redux Toolkit (slices + async thunks) |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh tokens) |
| Payments | Paystack (redirect + webhook) |
| Email | Nodemailer (SMTP / Mailtrap) |
| Uploads | Multer (local disk, upgradeable to S3) |

---

## Project Structure

```
sinipsa/
├── backend/
│   ├── config/          # DB connection
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, error handler, multer
│   ├── models/          # Mongoose models
│   ├── routes/          # Express routers
│   ├── scripts/         # DB seeder
│   ├── utils/           # Email + Paystack services
│   ├── uploads/         # Uploaded product images (auto-created)
│   ├── .env             # Backend environment variables
│   └── server.js        # Entry point
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/  # Shared components (Navbar, Footer, etc.)
    │   ├── pages/       # Customer + Admin page components
    │   │   └── admin/   # Admin-only pages
    │   ├── store/       # Redux store + slices
    │   ├── App.jsx      # Routes configuration
    │   └── main.jsx     # Entry point
    ├── .env             # Frontend environment variables
    └── vite.config.js
```

---

## Features

### Customer Features
- 🛍️ **Product Catalog** — Shop page with search, filters (category, price range), and sorting
- 🔍 **Product Details** — Image gallery, variants, related products, reviews & ratings
- 🛒 **Cart** — Persistent cart (localStorage for guests, synced on login)
- ❤️ **Wishlist** — Save and manage favourite products
- 💳 **Checkout** — Address form, coupon codes, Paystack / Cash on Delivery
- 📦 **Order History** — View all past orders with status tracking, cancel orders
- 👤 **Profile** — Update personal info, change password, manage avatar

### Authentication
- Register / Login / Logout
- Email verification (OTP code)
- Forgot & Reset password (email link)
- JWT access + refresh token pattern
- Persistent session via localStorage

### Admin Dashboard
- 📊 **Dashboard** — Revenue chart, top products, recent orders, KPI cards
- 📦 **Products** — Create, edit, delete, toggle visibility, upload images, manage variants/stock
- 🏷️ **Categories** — CRUD with image upload
- 🚚 **Orders** — View all orders, update status (Processing → Shipped → Delivered), issue refunds
- 👥 **Customers** — View all registered users with search
- 🎟️ **Coupons** — Create % or fixed discount codes with expiry, usage limits
- ⚙️ **Settings** — Admin profile, password change, store configuration

---

## Getting Started

### Prerequisites

- **Node.js** v18+
- **MongoDB** — Running locally (`mongod`) **or** a [MongoDB Atlas](https://cloud.mongodb.com) cluster (recommended)
- **npm** v9+

### Environment Variables

#### Backend — `backend/.env`

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/candythrift
# Or Atlas:
# MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/candythrift

JWT_SECRET=your_super_secret_access_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_ACCESS_EXPIRE=1h
JWT_REFRESH_EXPIRE=7d

# Paystack — get from https://dashboard.paystack.com
PAYSTACK_SECRET_KEY=
PAYSTACK_PUBLIC_KEY=

# Nodemailer — use Mailtrap for dev: https://mailtrap.io
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_mailtrap_user
SMTP_PASS=your_mailtrap_password
FROM_EMAIL=noreply@candythrift.com
FROM_NAME=Candy Thrift Store

CLIENT_URL=http://localhost:5173
```

#### Frontend — `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

### Installation

```bash
# Install backend dependencies
cd sinipsa/backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Running the App

Open **two terminals** and run both servers:

```bash
# Terminal 1 — Backend (port 5000)
cd sinipsa/backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd sinipsa/frontend
npm run dev
```

Then open **http://localhost:5173** in your browser.

#### Seed the Database (Optional)

Ensure MongoDB is running first, then:

```bash
cd sinipsa/backend
npm run seed
```

This creates sample categories, products, and an admin user:
- **Admin Email:** `admin@candythrift.com`
- **Admin Password:** `adminpassword123`

---

## API Reference

All API endpoints are prefixed with `/api`.

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register user | — |
| POST | `/auth/login` | Login user | — |
| POST | `/auth/logout` | Logout | JWT |
| POST | `/auth/verify-email` | Verify email OTP | — |
| POST | `/auth/forgot-password` | Send reset email | — |
| POST | `/auth/reset-password` | Reset password | — |
| GET | `/products` | List products | — |
| GET | `/products/:id` | Product details | — |
| POST | `/products` | Create product | Admin |
| PUT | `/products/:id` | Update product | Admin |
| DELETE | `/products/:id` | Delete product | Admin |
| GET | `/categories` | List categories | — |
| POST | `/categories` | Create category | Admin |
| GET | `/cart` | Get cart | JWT |
| POST | `/cart/add` | Add to cart | JWT |
| POST | `/orders` | Place order | JWT |
| GET | `/orders/my-orders` | My orders | JWT |
| GET | `/orders` | All orders | Admin |
| PUT | `/orders/:id/status` | Update order status | Admin |
| PUT | `/orders/:id/refund` | Refund order | Admin |
| GET | `/users` | All users | Admin |
| GET | `/coupons` | List coupons | Admin |
| POST | `/coupons` | Create coupon | Admin |
| POST | `/coupons/validate` | Validate coupon | JWT |
| GET | `/dashboard` | Analytics data | Admin |

---

## Deployment

### Frontend (Vercel / Netlify)

1. Build the frontend: `npm run build` (output: `dist/`)
2. Set `VITE_API_URL` to your production backend URL
3. Add a `vercel.json` or `_redirects` for SPA routing:

```json
// vercel.json
{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }
```

### Backend (Railway / Render / VPS)

1. Set all environment variables in the platform dashboard
2. Set `NODE_ENV=production`
3. Use `MONGODB_URI` pointing to MongoDB Atlas
4. `npm start` is the start command

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `ECONNREFUSED` on backend start | MongoDB is not running. Start with `mongod` or switch to Atlas |
| Images not loading | Check that `uploads/` exists in backend root and the static middleware is configured |
| Payment redirect not working | Ensure `CLIENT_URL` is set correctly in backend `.env` |
| CORS errors | Ensure `CLIENT_URL` in backend matches your frontend origin exactly |
| Email not sending | In dev, use Mailtrap. Check SMTP credentials in `.env` |

---

## License

MIT © Candy Thrift Store 2026
