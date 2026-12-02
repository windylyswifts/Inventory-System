# Live Technical Defense Q&A & Demo Script

## 1. 3-Minute Live Demo Script
1. **PostgreSQL & pgAdmin 4 (1 min)**
   - Open pgAdmin 4 → Query Tool → run `database/inventory_system.sql`.
   - Show the 5 tables under `Schemas > public > Tables` and run the `EXPLAIN ANALYZE` low-stock query to demonstrate `idx_products_low_stock`.
   - Show `database/pgadmin_backup_restore.md` and point to the `.backup` (Custom) and `.sql` (Plain) dump/restore commands.
2. **ERD Walkthrough (30 sec)**
   - Open `docs/ERD_SPECS.md` and briefly trace `categories`, `suppliers`, `warehouses` → `products` → `stock_movements`.
3. **React + Tailwind UI (1.5 min)**
   - Run `npm run dev` and open the app.
   - Filter by SKU/Category and toggle **LOW STOCK ONLY**.
   - Click **MOVE** on a SKU, commit an `IN` or `OUT` movement, and show the KPI bar + Audit Log updating immediately.
   - Click **SQL SYNC** to download `stock_movements_sync.sql` and **CSV** for spreadsheet export.

## 2. Anticipated Defense Q&A
- **Q: Why is the database in 3NF?**
  - **A:** Every non-key attribute depends only on the primary key. Categories, suppliers, and warehouses are separated into their own tables so updating a supplier email or warehouse location happens in one row without update anomalies.
- **Q: Why use a partial index (`idx_products_low_stock`) instead of a regular index?**
  - **A:** Most products are in healthy stock. A partial index with `WHERE stock_qty <= reorder_level` keeps the index small and fast specifically for reorder/alert queries.
- **Q: How does the React UI stay consistent with PostgreSQL without a backend?**
  - **A:** `src/data/seedInventory.js` mirrors the exact PostgreSQL seed data in `localStorage`, enforces the same `OUT <= stock_qty` and non-negative constraints, and exports valid PostgreSQL `INSERT` statements via **SQL SYNC**.
- **Q: What is the difference between `.sql` (Plain) and `.backup` (Custom) in pgAdmin?**
  - **A:** `.sql` is human-readable SQL executed in Query Tool or `psql`; `.backup` (`pg_dump -Fc`) is compressed binary supporting selective object restore via `pg_restore` or pgAdmin's Restore dialog.
