# Entity-Relationship Diagrams (ERD)

## 1. Crow's Foot Notation (Relational / Physical)

```mermaid
erDiagram
    CATEGORIES ||--o{ PRODUCTS : "classifies"
    SUPPLIERS  ||--o{ PRODUCTS : "supplies"
    WAREHOUSES ||--o{ PRODUCTS : "stores"
    PRODUCTS   ||--o{ STOCK_MOVEMENTS : "logs"

    CATEGORIES {
        int category_id PK
        varchar category_name UK
        varchar description
    }

    SUPPLIERS {
        int supplier_id PK
        varchar supplier_name UK
        varchar contact_email UK
        varchar phone
    }

    WAREHOUSES {
        int warehouse_id PK
        varchar warehouse_code UK
        varchar warehouse_name
        varchar location
    }

    PRODUCTS {
        int product_id PK
        varchar sku UK
        varchar product_name
        int category_id FK
        int supplier_id FK
        int warehouse_id FK
        numeric unit_price
        int stock_qty
        int reorder_level
        boolean is_active
        timestamptz updated_at
    }

    STOCK_MOVEMENTS {
        int movement_id PK
        int product_id FK
        varchar movement_type
        int quantity
        varchar reference_no
        varchar notes
        timestamptz created_at
    }
```

---

## 2. Chen Notation (Conceptual)

```mermaid
flowchart LR
    C["CATEGORIES"] --- R1{"classifies"}
    R1 -- "1 : N" --- P["PRODUCTS"]

    S["SUPPLIERS"] --- R2{"supplies"}
    R2 -- "1 : N" --- P

    W["WAREHOUSES"] --- R3{"stores"}
    R3 -- "1 : N" --- P

    P --- R4{"logs"}
    R4 -- "1 : N" --- M["STOCK_MOVEMENTS"]
```

### Relationship & Cardinality Summary
- **CATEGORIES (1) → PRODUCTS (N):** Mandatory (`NOT NULL` FK, `ON DELETE RESTRICT`). Every product belongs to one category.
- **SUPPLIERS (1) → PRODUCTS (N):** Mandatory (`NOT NULL` FK, `ON DELETE RESTRICT`). Every product has one primary supplier.
- **WAREHOUSES (1) → PRODUCTS (N):** Mandatory (`NOT NULL` FK, `ON DELETE RESTRICT`). Every product is assigned to one warehouse.
- **PRODUCTS (1) → STOCK_MOVEMENTS (N):** Mandatory (`NOT NULL` FK, `ON DELETE CASCADE`). Every stock movement references one product.
