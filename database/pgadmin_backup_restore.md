# pgAdmin 4 Execution, Backup & Restore Guide

## 1. Execute Schema & Seed Data
1. Open **pgAdmin 4** and connect to your local PostgreSQL server.
2. Right-click **Databases** → **Create** → **Database…** → name it `inventory_db` → **Save**.
3. Select `inventory_db`, open **Tools** → **Query Tool**.
4. Click **Open File** (folder icon), select `database/inventory_system.sql`, and press **F5** (Execute).
5. Verify tables under `Schemas > public > Tables` (`categories`, `suppliers`, `warehouses`, `products`, `stock_movements`).

---

## 2. Backup (Both Formats)

### A. Custom Archive (`.backup`) — Recommended for pgAdmin Restore
- **pgAdmin GUI:** Right-click `inventory_db` → **Backup…**
  - **Filename:** `inventory_db_YYYYMMDD.backup`
  - **Format:** `Custom`
  - Click **Backup**.
- **CLI Equivalent:**
  ```bash
  pg_dump -U postgres -F c -b -v -f inventory_db.backup inventory_db
  ```

### B. Plain SQL (`.sql`) — Human-Readable Script
- **pgAdmin GUI:** Right-click `inventory_db` → **Backup…**
  - **Filename:** `inventory_db_plain.sql`
  - **Format:** `Plain`
  - Click **Backup**.
- **CLI Equivalent:**
  ```bash
  pg_dump -U postgres -F p -f inventory_db_plain.sql inventory_db
  ```

---

## 3. Restore (Both Formats)

### A. Restore Custom `.backup`
1. Create a fresh target database (e.g., `inventory_db_restored`).
2. Right-click `inventory_db_restored` → **Restore…**
3. **Format:** `Custom or tar` → select `inventory_db_YYYYMMDD.backup` → click **Restore**.
4. **CLI Equivalent:**
   ```bash
   pg_restore -U postgres -d inventory_db_restored -v inventory_db.backup
   ```

### B. Restore Plain `.sql`
1. Create a fresh target database (`inventory_db_restored`).
2. Open **Query Tool** on `inventory_db_restored`, open `inventory_db_plain.sql`, and press **F5**.
3. **CLI Equivalent:**
   ```bash
   psql -U postgres -d inventory_db_restored -f inventory_db_plain.sql
   ```
