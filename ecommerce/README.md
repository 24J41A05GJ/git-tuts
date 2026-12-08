# Advanced Full-Stack E-Commerce Website with AI Features

A modern, full-stack E-Commerce platform built with **React**, **Node.js/Express**, **Tailwind CSS**, and **MongoDB**. The platform includes Stripe/Razorpay checkouts, an Admin Panel for management/analytics, and AI-driven enhancements (chatbot, recommendation engine, sentiment review auditing, voice search, and multi-language translation).

## Project Structure
- `frontend/`: Customer-facing web client built with Vite, React, and Tailwind CSS.
- `backend/`: Node.js & Express REST API with MongoDB database schema.
- `admin-panel/`: Admin-facing dashboard built with Vite, React, and Tailwind CSS.
- `database/`: Database configuration and seeding scripts.
- `docs/`: System documentation (APIs, schemas, guides, and tests).

## Setup & Running Locallybb

Refer to individual folders for setup, or read the full details in:
- `docs/setup_instructions.md`
- `docs/api_documentation.md`

### Environment Configuration
Copy the `.env.example` in the backend folder to `.env` and fill out your variables:
```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_jwt_secret_key
STRIPE_SECRET_KEY=your_stripe_secret_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret
CLOUDINARY_URL=your_cloudinary_url
```

## Features
- **Frontend**: Responsive, modern, dark/light mode toggle, product filters, real-time search, voice search, comparison tool, multi-language support.
- **Backend**: JWT authentication (Admin/Customer roles), rate limiting, helmet security, order invoice generation, cart & wishlist sync.
- **Admin Panel**: Sales analytics, revenue & category tracking graphs, inventory alert dashboard, product/order controllers.
- **AI Extensions**: Customer support chatbot, content-filtering recommendation carousel, customer sentiment analyzer.
