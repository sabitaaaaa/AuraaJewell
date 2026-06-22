# Aura Gems — API Documentation

Base URL: `http://localhost/api` (via NGINX gateway)

## Authentication

### POST /auth/register
```json
{ "email": "user@example.com", "password": "password123", "firstName": "Jane", "lastName": "Doe" }
```

### POST /auth/login
```json
{ "email": "user@example.com", "password": "password123" }
```
Response: `{ accessToken, refreshToken, user }`

### POST /auth/refresh
```json
{ "refreshToken": "..." }
```

### GET /auth/me
Headers: `Authorization: Bearer <token>`

### GET /auth/validate
Internal token validation for other services.

---

## Products

### GET /products/products
Query: `page`, `limit`, `search`, `categoryId`, `minPrice`, `maxPrice`, `metalType`, `featured`, `sortBy`, `sortOrder`

### GET /products/products/:id
### GET /products/products/slug/:slug
### GET /products/categories
### GET /products/products/recommendations?productId=
### GET /products/gold-price
### POST /products/coupons/validate
```json
{ "code": "AURA10", "orderTotal": 1000 }
```

### POST /products/products (Admin)
### PATCH /products/products/:id/inventory (Admin)

---

## Orders

### POST /orders/
```json
{
  "items": [{ "productId": "...", "quantity": 1 }],
  "shippingAddress": { "street": "", "city": "", "state": "", "zipCode": "", "country": "" },
  "couponCode": "AURA10"
}
```

### GET /orders/
### GET /orders/:id
### GET /orders/:id/invoice (PDF)
### PATCH /orders/:id/status (Admin)

### WebSocket: ws://host/api/orders/ws?userId={userId}

---

## Payments

### POST /payments/checkout
```json
{
  "orderId": "...",
  "userId": "...",
  "amount": 1500.00,
  "email": "user@example.com",
  "successUrl": "http://localhost/orders?success=true",
  "cancelUrl": "http://localhost/cart"
}
```

### POST /payments/webhook (Stripe)
### POST /payments/refund/:paymentId (Admin)

---

## Reviews

### GET /reviews/product/:productId
### POST /reviews/
```json
{ "productId": "...", "rating": 5, "title": "Beautiful", "comment": "...", "userName": "Jane" }
```
### PATCH /reviews/:id/moderate (Admin)
### GET /reviews/moderation/pending (Admin)

---

## Analytics (Admin)

### GET /analytics/dashboard
### POST /analytics/track

---

## Error Format
```json
{ "success": false, "message": "Error description", "code": "ERROR_CODE" }
```
