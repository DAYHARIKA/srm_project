# ⚡ NovaShop | Next-Gen E-Commerce Experience

NovaShop is an elegant, full-stack, dark-themed e-commerce web application. It integrates a **Next.js** frontend with a **MongoDB** database, handling user authentication, a searchable product catalog, persistent shopping carts, order checkouts, invoice tracking, and a comprehensive admin management console.

---

## 🚀 Key Features

* **🛡️ JWT Cookie-based Authentication**: Secure user register, login, and logout. Passwords are encrypted using `bcryptjs`.
* **📦 Persistent Shopping Cart**: Shopping cart states are saved directly to MongoDB, enabling customers to access their cart items from any device.
* **🔍 Dynamic Product Catalog**: Browse products by categories, search items via fuzzy titles/descriptions, and sort them dynamically by newest additions or price.
* **💳 Inventory-Checking Checkout**: Places orders, validates real-time inventory limits, deducts stock quantities, and clears the user's cart on completion.
* **🧾 Order History & Invoices**: Generates billing summaries and invoices representing snapshots of purchased items (to ensure invoice integrity even if catalog prices change).
* **⚙️ Admin Dashboard (CRUD)**: Manage catalog inventory in real-time. Admins can create new products, edit item titles/descriptions/stock/prices, delete products, and change order shipment statuses (Processing, Shipped, Delivered, Cancelled).

---

## 🛠️ Technology Stack

* **Frontend**: React (Next.js App Router), Client-Side Context (`useApp`), CSS Modules, and custom styled-jsx.
* **Backend**: Next.js API Routes (Serverless endpoints, Node.js runtime).
* **Database**: MongoDB (connected using Mongoose ODM).
* **Security & Auth**: JSON Web Tokens (JWT) stored in HTTP-Only, SameSite cookie sessions, and hashed passwords via `bcryptjs`.
* **Aesthetics**: Modern dark mode built with custom CSS variables, glassmorphism card designs, neon glow headers, custom scrollbars, and keyframe animations.

---

## ⚙️ Setting Up Your Laptop

### 1. Requirements
Ensure you have **Node.js (v18+)** and **MongoDB** installed.
* **MongoDB Option A (Local)**: Ensure the database service is running locally on port `27017`.
* **MongoDB Option B (Cloud)**: Setup a free database at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).

### 2. Configure Environment Variables
Create a `.env.local` file in your root folder (this has already been created for local setups):
```env
MONGODB_URI=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=your-random-jwt-encryption-secret-key
```
*(If using MongoDB Atlas, replace the local URI with your Atlas cluster connection string).*

### 3. Install Dependencies
Run the installation command in the project directory:
```bash
npm install
```

### 4. Run the Server
Launch the local Next.js development server:
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your web browser.

---

## 🧭 Navigating the App

### 🔄 Seeding Mock Products
When you first run the server on a new database, the catalog will be empty. Click the **🚀 Seed Demo Products** button on the homepage to instantly import 6 premium demo products (Electronics, Fashion, Fitness, Home).

### 👤 Testing Roles (User vs. Admin)
* **Registering**: Create an account on the `/register` page.
* **First-User Admin Rule**: **The first user who registers in the database is automatically granted the `admin` role**. Subsequent sign-ups will be assigned the `user` role.
* **Admin Dashboard**: Click the **Admin** button in the navbar to create, edit, or delete items. Or, go to `/orders` to view/modify the status of any order in the system.

---

## 📂 Project Architecture

```
src/
├── app/
│   ├── admin/             # Admin Dashboard CRUD
│   ├── api/
│   │   ├── auth/          # me, login, register, logout handlers
│   │   ├── cart/          # cart management API
│   │   ├── orders/        # order checkout & status updates API
│   │   ├── products/      # product details CRUD API
│   │   └── seed/          # demo catalog seeder
│   ├── cart/              # cart items UI page
│   ├── checkout/          # shipping & place order checkout form
│   ├── login/             # login page
│   ├── register/          # registration page
│   ├── orders/            # order invoice tracking lists & invoice views
│   ├── products/          # dynamic single product details route
│   ├── globals.css        # dark design system variable files
│   └── layout.js          # navbar wrapper & context hydration
├── components/
│   └── Navbar.js          # search header & user menu dropdown
├── context/
│   └── AppContext.js      # global toast alerts, auth context, & cart context
├── lib/
│   ├── auth.js            # JWT cookie signing & authentication helpers
│   └── dbConnect.js       # cached mongoose connection pools
└── models/
    ├── Order.js           # order database schemas
    ├── Product.js         # product database schemas
    └── User.js            # user database schemas
```
