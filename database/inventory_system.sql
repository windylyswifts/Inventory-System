-- ============================================================================
-- LOCAL-FIRST INVENTORY SYSTEM — POSTGRESQL SCHEMA (3NF)
-- Target: PostgreSQL 14+ / pgAdmin 4 Query Tool
-- Topics: 3NF Normalization, PK/FK/CHECK/UNIQUE, B-Tree & Partial Indexes
-- ============================================================================

-- Clean slate for repeatable execution in pgAdmin
DROP TABLE IF EXISTS stock_movements CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS warehouses CASCADE;
DROP TABLE IF EXISTS suppliers CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

-- ----------------------------------------------------------------------------
-- 1. CATEGORIES (3NF: category_id -> category_name, description)
-- ----------------------------------------------------------------------------
CREATE TABLE categories (
    category_id   SERIAL PRIMARY KEY,
    category_name VARCHAR(60)  NOT NULL UNIQUE,
    description   VARCHAR(200)
);

-- ----------------------------------------------------------------------------
-- 2. SUPPLIERS (3NF: supplier_id -> supplier_name, contact_email, phone)
-- ----------------------------------------------------------------------------
CREATE TABLE suppliers (
    supplier_id   SERIAL PRIMARY KEY,
    supplier_name VARCHAR(100) NOT NULL UNIQUE,
    contact_email VARCHAR(120) NOT NULL UNIQUE CHECK (contact_email ~* '^[^@]+@[^@]+\.[^@]+$'),
    phone         VARCHAR(30)  NOT NULL
);

-- ----------------------------------------------------------------------------
-- 3. WAREHOUSES (3NF: warehouse_id -> warehouse_code, location)
-- ----------------------------------------------------------------------------
CREATE TABLE warehouses (
    warehouse_id   SERIAL PRIMARY KEY,
    warehouse_code VARCHAR(16)  NOT NULL UNIQUE,
    warehouse_name VARCHAR(80)  NOT NULL,
    location       VARCHAR(120) NOT NULL
);

-- ----------------------------------------------------------------------------
-- 4. PRODUCTS (3NF: product_id -> sku, name, category_id, supplier_id, ...)
-- ----------------------------------------------------------------------------
CREATE TABLE products (
    product_id    SERIAL PRIMARY KEY,
    sku           VARCHAR(32)    NOT NULL UNIQUE,
    product_name  VARCHAR(120)   NOT NULL,
    category_id   INT            NOT NULL REFERENCES categories(category_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    supplier_id   INT            NOT NULL REFERENCES suppliers(supplier_id)  ON UPDATE CASCADE ON DELETE RESTRICT,
    warehouse_id  INT            NOT NULL REFERENCES warehouses(warehouse_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    unit_price    NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    stock_qty     INT            NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    reorder_level INT            NOT NULL DEFAULT 10 CHECK (reorder_level >= 0),
    is_active     BOOLEAN        NOT NULL DEFAULT TRUE,
    updated_at    TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. STOCK_MOVEMENTS (Audit ledger of IN / OUT / ADJUSTMENT)
-- ----------------------------------------------------------------------------
CREATE TABLE stock_movements (
    movement_id   SERIAL PRIMARY KEY,
    product_id    INT         NOT NULL REFERENCES products(product_id) ON UPDATE CASCADE ON DELETE CASCADE,
    movement_type VARCHAR(12) NOT NULL CHECK (movement_type IN ('IN', 'OUT', 'ADJUSTMENT')),
    quantity      INT         NOT NULL CHECK (quantity <> 0),
    reference_no  VARCHAR(40) NOT NULL,
    notes         VARCHAR(200),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- INDEXES (B-Tree & Partial Indexes for Query Optimization)
-- ----------------------------------------------------------------------------
-- B-Tree indexes on foreign keys and frequent filter/sort columns
CREATE INDEX idx_products_category_id  ON products (category_id);
CREATE INDEX idx_products_supplier_id  ON products (supplier_id);
CREATE INDEX idx_products_warehouse_id ON products (warehouse_id);
CREATE INDEX idx_movements_product_at  ON stock_movements (product_id, created_at DESC);

-- Partial index: fast lookup for active products at or below reorder_level
CREATE INDEX idx_products_low_stock
    ON products (sku, stock_qty, reorder_level)
    WHERE is_active = TRUE AND stock_qty <= reorder_level;

-- ----------------------------------------------------------------------------
-- SEED DATA (Mirrors React UI initial localStorage dataset)
-- ----------------------------------------------------------------------------
INSERT INTO categories (category_name, description) VALUES
    ('Compute & Peripherals', 'Keyboards, mice, docks, and workstation hardware'),
    ('Networking',            'Switches, routers, SFP+ transceivers, and cabling'),
    ('Storage & Memory',      'NVMe SSDs, enterprise HDDs, and ECC RAM modules'),
    ('Power & Cooling',       'UPS units, PDUs, and rackmount cooling fans');

INSERT INTO suppliers (supplier_name, contact_email, phone) VALUES
    ('Apex Silicon Corp',    'orders@apexsilicon.example',   '+1-555-0142'),
    ('NorthStar Logistics',  'supply@northstar.example',     '+1-555-0188'),
    ('VoltEdge Systems',     'sales@voltedge.example',       '+1-555-0194');

INSERT INTO warehouses (warehouse_code, warehouse_name, location) VALUES
    ('WH-MNL-01', 'Manila Central Hub',   'Makati, Metro Manila'),
    ('WH-CEB-02', 'Cebu Regional Depot',  'Mandaue, Cebu');

INSERT INTO products (sku, product_name, category_id, supplier_id, warehouse_id, unit_price, stock_qty, reorder_level, is_active) VALUES
    ('SKU-1001', 'Mechanical Keyboard TKL',     1, 1, 1, 129.00, 42, 15, TRUE),
    ('SKU-1002', 'USB-C Thunderbolt 4 Dock',    1, 1, 1, 249.50,  8, 10, TRUE),
    ('SKU-2001', '24-Port Managed PoE Switch',  2, 2, 1, 419.00, 14,  8, TRUE),
    ('SKU-2002', 'Cat6A Shielded Patch 5m',     2, 2, 2,  14.75,  0, 25, TRUE),
    ('SKU-3001', 'NVMe Gen4 SSD 2TB',           3, 1, 1, 185.00, 27, 12, TRUE),
    ('SKU-3002', 'DDR5 32GB ECC UDIMM',         3, 2, 2, 162.00,  5, 10, TRUE),
    ('SKU-4001', '1500VA Rackmount UPS',        4, 3, 1, 340.00, 11,  6, TRUE),
    ('SKU-4002', '1U Switched PDU 8-Outlet',    4, 3, 2, 210.00,  3,  5, TRUE);

INSERT INTO stock_movements (product_id, movement_type, quantity, reference_no, notes) VALUES
    (1, 'IN',  50, 'PO-2026-001', 'Initial stock intake'),
    (1, 'OUT', -8, 'SO-2026-014', 'Workstation rollout'),
    (2, 'IN',  15, 'PO-2026-002', 'Initial stock intake'),
    (2, 'OUT', -7, 'SO-2026-019', 'Engineering team dispatch'),
    (4, 'IN',  25, 'PO-2026-003', 'Cebu depot restock'),
    (4, 'OUT',-25, 'SO-2026-022', 'Data center cabling batch');

-- ----------------------------------------------------------------------------
-- VERIFICATION & OPTIMIZATION QUERIES (Run in pgAdmin Query Tool)
-- ----------------------------------------------------------------------------
-- 1. Low-stock alert query (uses partial index idx_products_low_stock)
EXPLAIN ANALYZE
SELECT p.sku, p.product_name, p.stock_qty, p.reorder_level, w.warehouse_code
FROM products p
JOIN warehouses w ON w.warehouse_id = p.warehouse_id
WHERE p.is_active = TRUE AND p.stock_qty <= p.reorder_level
ORDER BY p.stock_qty ASC;

-- 2. Inventory valuation by category
SELECT c.category_name,
       COUNT(p.product_id) AS sku_count,
       SUM(p.stock_qty) AS total_units,
       SUM(p.stock_qty * p.unit_price) AS total_value
FROM categories c
LEFT JOIN products p ON p.category_id = c.category_id AND p.is_active = TRUE
GROUP BY c.category_id, c.category_name
ORDER BY total_value DESC NULLS LAST;
