# Local-First Inventory Management System — Project Documentation

## 1. System Overview
A local-first Inventory Management System built for a 4–5 member group project using **PostgreSQL (pgAdmin 4)** for relational data modeling, constraints, indexing, and backup/restore, paired with a **React + Tailwind CSS** client-side UI (`localStorage` persistence + CSV/SQL export).

## 2. Database Architecture (3NF)
The schema in `database/inventory_system.sql` is normalized to **Third Normal Form (3NF)**:
- **`categories`**: `category_id` (PK), `category_name` (UNIQUE), `description`
- **`suppliers`**: `supplier_id` (PK), `supplier_name`, `contact_email` (UNIQUE), `phone`
- **`warehouses`**: `warehouse_id` (PK), `warehouse_code` (UNIQUE), `warehouse_name`, `location`
- **`products`**: `product_id` (PK), `sku` (UNIQUE), `product_name`, `category_id` (FK), `supplier_id` (FK), `warehouse_id` (FK), `unit_price` (`CHECK >= 0`), `stock_qty` (`CHECK >= 0`), `reorder_level` (`CHECK >= 0`), `is_active`, `updated_at`
- **`stock_movements`**: `movement_id` (PK), `product_id` (FK), `movement_type` (`CHECK IN ('IN','OUT','ADJUSTMENT')`), `quantity` (`CHECK >= 0`), `reference_no`, `notes`, `created_at`

## 3. Indexing & Optimization
- **B-Tree Indexes**: `idx_products_sku`, `idx_products_category`, `idx_movements_product_created`
- **Partial Index**: `idx_products_low_stock` on `products(stock_qty, reorder_level) WHERE stock_qty <= reorder_level` — optimizes low-stock alert queries without indexing healthy-stock rows.

## 4. Local-First Frontend Architecture
- **No Backend Server**: Runs purely in the browser via Vite + React + Tailwind CSS.
- **State Persistence**: `src/data/seedInventory.js` initializes `localStorage` with the exact same 4 categories, 3 suppliers, 2 warehouses, 8 SKUs, and 6 stock movements as `database/inventory_system.sql`.
- **PostgreSQL Sync**: The **SQL SYNC** button exports `INSERT INTO stock_movements ...` statements ready to paste into pgAdmin 4 Query Tool.
