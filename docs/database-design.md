# Aura Gems — Database Design (ER Diagrams)

Aura Gems uses a single application data model organized by domain. Collections remain logically separated for auth, catalog, orders, payments, reviews, and analytics so the code stays modular and easy to maintain.

## Auth Domain (`aura_auth`)

```mermaid
erDiagram
    User ||--o{ Session : has
    User {
        ObjectId id PK
        string email UK
        string passwordHash
        string firstName
        string lastName
        enum role
        boolean isEmailVerified
        string[] wishlist
    }
    Session {
        ObjectId id PK
        ObjectId userId FK
        string refreshToken UK
        datetime expiresAt
    }
    RolePermission {
        enum role UK
        string[] permissions
    }
```

## Catalog Domain (`aura_products`)

```mermaid
erDiagram
    Category ||--o{ Product : contains
    Product ||--|| Inventory : has
    Product {
        ObjectId id PK
        string slug UK
        string sku UK
        ObjectId categoryId FK
        float price
        string[] images
        string metalType
        float averageRating
    }
    Inventory {
        ObjectId productId FK UK
        int quantity
        int reserved
        int lowStockThreshold
    }
    Coupon {
        string code UK
        string discountType
        float discountValue
    }
    GoldPrice {
        float pricePerGram
        datetime fetchedAt
    }
```

## Orders Domain (`aura_orders`)

```mermaid
erDiagram
    Order {
        ObjectId id PK
        string orderNumber UK
        ObjectId userId
        enum status
        OrderItem[] items
        float total
        Address shippingAddress
        StatusEntry[] statusHistory
    }
```

## Payments Domain (`aura_payments`)

```mermaid
erDiagram
    Payment ||--o{ Transaction : has
    Payment {
        ObjectId id PK
        ObjectId orderId
        float amount
        enum status
        string stripePaymentId UK
    }
    Transaction {
        ObjectId paymentId FK
        string type
        float amount
    }
```

## Indexing Strategy

| Collection | Index | Purpose |
|------------|-------|---------|
| users | email (unique) | Login lookup |
| products | slug, sku, categoryId, price | Catalog queries |
| orders | userId, status, createdAt | Order history |
| reviews | productId, status | Product reviews |
| analytics_events | type, createdAt | Dashboard aggregation |

## Transaction Handling

- **Order creation**: Validated stock check via catalog domain before persist
- **Payment webhook**: Idempotent update via Stripe session ID
- **Stock reservation**: Optimistic locking via Prisma atomic increments
