# REST API Documentation

All routes are mounted relative to the root URL (e.g. `http://localhost:5000`).

---

## Authentication Endpoints (`/api/auth`)

### 1. Register User
- **URL**: `/api/auth/register`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "securepassword123"
  }
  ```
- **Response (201)**:
  ```json
  {
    "success": true,
    "message": "Registration successful! Verification email simulated in server console.",
    "verificationUrl": "http://localhost:5000/api/auth/verify/e83f..."
  }
  ```

### 2. Verify Email
- **URL**: `/api/auth/verify/:token`
- **Method**: `GET`
- **Response (200)**: Serves email confirmation web page.

### 3. Login
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "jane@example.com",
    "password": "securepassword123"
  }
  ```
- **Response (200)**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOi...",
    "user": {
      "id": "647b...",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "customer"
    }
  }
  ```

---

## Product & Review Endpoints (`/api/products`)

### 1. Get Products (With search, sort, filter)
- **URL**: `/api/products`
- **Method**: `GET`
- **Query Params**:
  - `search`: string keyword
  - `category`: slug string
  - `minPrice`: number
  - `maxPrice`: number
  - `sort`: `price-asc` | `price-desc` | `rating` | `newest`
- **Response (200)**: returns products array and pagination parameters.

### 2. Write Product Review
- **URL**: `/api/products/:id/reviews`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "rating": 5,
    "comment": "Absolutely love these headphones!"
  }
  ```
- **Response (210)**: records review and computes AI sentiment (`positive`/`negative`/`neutral`).

---

## Cart & Order Endpoints

### 1. Synchronize Cart
- **URL**: `/api/cart`
- **Method**: `GET` & `POST` & `DELETE`
- **Headers**: `Authorization: Bearer <token>`

### 2. Place Order
- **URL**: `/api/orders`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "orderItems": [{ "product": "647b...", "quantity": 1, "name": "...", "price": 10 }],
    "shippingAddress": { "address": "123 Main St", "city": "NYC", "postalCode": "10001", "country": "US" },
    "paymentMethod": "Stripe"
  }
  ```

### 3. Stream PDF Invoice
- **URL**: `/api/orders/:id/invoice`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <token>` (or `auth_token` in query parameter).
