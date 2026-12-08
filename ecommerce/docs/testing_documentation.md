# Testing Documentation

This document describes procedures to run tests and verify system features.

---

## 1. REST API Authentication Flow Checks

Verify email confirmation and password reset hooks:
1. Fire a `POST` request to register a user at `/api/auth/register`.
2. Inspect the server terminal stdout logs:
   - You will see the **EMAIL VERIFICATION SIMULATOR** log displaying a local URL (e.g., `http://localhost:5000/api/auth/verify/<token>`).
3. Click the verification URL. You will see a success verification webpage.
4. Issue a `POST` request to login with the registered email. Verify that a token is returned.

---

## 2. Catalog & Filter Verification

1. Retrieve all products: `GET /api/products`.
2. Apply price caps: `GET /api/products?maxPrice=100`. Verify that all items returned have prices less than or equal to $100.
3. Query items via voice search:
   - In the frontend catalog page, click the mic icon.
   - Say "headphones" or "smartwatch".
   - The search input will automatically update and filter items.

---

## 3. Checkout & Payment Simulation Checks

1. Add items to your cart and proceed to the Checkout screen.
2. Select **Stripe** or **Razorpay** checkout.
3. Click **Place Order**.
4. The system will detect missing production API keys and fallback to **Payment Simulation Mode**:
   - The checkout page redirects automatically to `http://localhost:3000/payment-success?orderId=<id>&method=Stripe-Simulated`.
5. On the Payment Success screen:
   - Verify the items summary.
   - Click **Download PDF Invoice**. Verify that a beautiful PDF document stream opens and prints order items details.

---

## 4. Admin Analytics & Inventory Checks

1. Log in to the Admin Panel (`http://localhost:3001`) using `admin@example.com` / `admin123`.
2. View the **Dashboard Tab**:
   - Verify the vector SVG charts load and display monthly growth lines and category bar heights.
   - Check the **Inventory Health Alerts** section.
3. Open the **Orders Manager**:
   - Select an order and change the milestone state (e.g., set status to `Delivered` and type a tracking number).
   - Log back into the Customer Profile page on the store site (`http://localhost:3000/#profile`) and verify that the delivery milestone progress tracker marks the step as active!
