# Database Schema Specification

This document maps out the MongoDB collections modeled via Mongoose.

```mermaid
erDiagram
    User ||--o{ Order : places
    User ||--o1 Cart : has
    User ||--o1 Wishlist : has
    User ||--o{ Review : writes
    Product ||--o{ Review : receives
    Product ||--o{ OrderItem : details
    Category ||--o{ Product : classifies
```

---

## 1. User Collection
- `name` (String, required): Full name of the user.
- `email` (String, required, unique, validated format): Registered email address.
- `password` (String, required, minlength: 6, hashed with bcrypt): User password.
- `role` (String, enum: `['customer', 'admin']`, default: `customer`).
- `isVerified` (Boolean, default: `false`): Verification status.
- `verificationToken` (String): Used during email token checks.
- `createdAt` (Date, default: `Date.now`).

---

## 2. Product Collection
- `name` (String, required, trimmed).
- `description` (String, required).
- `price` (Number, required, positive).
- `compareAtPrice` (Number, optional, positive): original retail price for discount calculations.
- `category` (ObjectId ref `Category`, required).
- `stock` (Number, required, positive, default: 0).
- `images` (Array of Strings, default: `[]`).
- `tags` (Array of Strings, default: `[]`).
- `rating` (Number, default: 0): Weighted rating mean.
- `numReviews` (Number, default: 0): Count of total user reviews.
- `aiKeywords` (Array of Strings, default: `[]`): Keywords generated for detail pages.

---

## 3. Order Collection
- `user` (ObjectId ref `User`, required).
- `orderItems` (Array of subdocuments):
  - `name`, `quantity`, `price`, `image`, `product` (ObjectId ref `Product`).
- `shippingAddress` (Subdocument):
  - `address`, `city`, `postalCode`, `country`.
- `paymentMethod` (String, enum: `['Stripe', 'Razorpay', 'COD']`).
- `paymentResult` (Subdocument, optional): details from gateway checkout response.
- `totalPrice` (Number, required).
- `orderStatus` (String, enum: `['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']`, default: `Pending`).
- `trackingNumber` (String).
- `createdAt` (Date, default: `Date.now`).

---

## 4. Review Collection
- `product` (ObjectId ref `Product`, required).
- `user` (ObjectId ref `User`, required).
- `userName` (String, required).
- `rating` (Number, required, 1-5).
- `comment` (String, required).
- `sentiment` (String, enum: `['positive', 'neutral', 'negative']`, default: `neutral`): computed via review text matching keywords.
