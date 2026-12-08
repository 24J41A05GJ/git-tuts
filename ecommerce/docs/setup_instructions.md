# Setup Instructions

Follow these steps to run the E-Commerce platform locally on your machine.

## Prerequisites
- **Node.js**: Version 16.x or higher
- **MongoDB**: (Optional) Local installation or MongoDB Atlas instance. The backend is configured to output warnings and fall back gracefully if an active instance is not found.

---

## 1. Backend Setup

1. Open your terminal and navigate to the backend folder:
   ```bash
   cd ecommerce/backend
   ```
2. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Set your environment parameters. (For simple local demonstration, the defaults will run out-of-the-box):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/ecommerce
   JWT_SECRET=super_secret_jwt_token_for_ecommerce_app_2026
   ```
4. Start the backend in development hot-reload mode:
   ```bash
   npm run dev
   ```
   The backend REST API will spin up on `http://localhost:5000`.

---

## 2. Database Seeding

To pre-load categories, products, coupons, and mock reviews:
1. Make sure your local MongoDB instance is active.
2. In the `ecommerce/` root directory, execute:
   ```bash
   cd database
   node seed.js
   ```
   This clears and populates the database collections.

---

## 3. Frontend Client Setup

1. Navigate to the frontend directory:
   ```bash
   cd ecommerce/frontend
   ```
2. Launch the Vite client server:
   ```bash
   npm run dev
   ```
   The customer store will open on `http://localhost:3000`.

---

## 4. Admin Panel Setup

1. Navigate to the admin-panel directory:
   ```bash
   cd ecommerce/admin-panel
   ```
2. Start the admin interface:
   ```bash
   npm run dev
   ```
   The administration dashboard will spin up on `http://localhost:3001`.
