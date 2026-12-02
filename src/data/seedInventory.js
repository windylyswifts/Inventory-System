const STORAGE_KEY = 'ite16_inventory_v1';

export const SEED_DATA = {
  categories: [
    { category_id: 1, category_name: 'Compute & Peripherals', description: 'Workstations, keyboards, mice, and docks' },
    { category_id: 2, category_name: 'Networking', description: 'Switches, routers, patch cables, and SFP modules' },
    { category_id: 3, category_name: 'Storage & Memory', description: 'NVMe SSDs, HDDs, and DDR5 RAM kits' },
    { category_id: 4, category_name: 'Power & Cooling', description: 'UPS units, PSUs, and thermal solutions' },
  ],
  suppliers: [
    { supplier_id: 1, supplier_name: 'Apex Silicon Corp', contact_email: 'orders@apexsilicon.example', phone: '+63-2-8801-1100' },
    { supplier_id: 2, supplier_name: 'NorthStar Logistics', contact_email: 'supply@northstar.example', phone: '+63-2-8802-2200' },
    { supplier_id: 3, supplier_name: 'VoltEdge Systems', contact_email: 'sales@voltedge.example', phone: '+63-32-410-3300' },
  ],
  warehouses: [
    { warehouse_id: 1, warehouse_code: 'WH-MNL-01', warehouse_name: 'Manila Central Hub', location: 'Makati, Metro Manila' },
    { warehouse_id: 2, warehouse_code: 'WH-CEB-02', warehouse_name: 'Cebu Regional Depot', location: 'Mandaue, Cebu' },
  ],
  products: [
    { product_id: 1, sku: 'SKU-1001', product_name: 'ThinkPad Mechanical Dock', category_id: 1, supplier_id: 1, warehouse_id: 1, unit_price: 8950.0, stock_qty: 24, reorder_level: 10, is_active: true, updated_at: '2026-12-01T08:00:00Z' },
    { product_id: 2, sku: 'SKU-1002', product_name: 'Keychron K2 Pro Wireless', category_id: 1, supplier_id: 2, warehouse_id: 1, unit_price: 5400.0, stock_qty: 6, reorder_level: 8, is_active: true, updated_at: '2026-12-01T08:00:00Z' },
    { product_id: 3, sku: 'SKU-2001', product_name: 'Ubiquiti 24-Port PoE Switch', category_id: 2, supplier_id: 1, warehouse_id: 1, unit_price: 22500.0, stock_qty: 4, reorder_level: 5, is_active: true, updated_at: '2026-12-01T08:00:00Z' },
    { product_id: 4, sku: 'SKU-2002', product_name: 'Cat6A Shielded Patch 2m', category_id: 2, supplier_id: 2, warehouse_id: 2, unit_price: 380.0, stock_qty: 140, reorder_level: 30, is_active: true, updated_at: '2026-12-01T08:00:00Z' },
    { product_id: 5, sku: 'SKU-3001', product_name: 'Samsung 990 Pro 2TB NVMe', category_id: 3, supplier_id: 1, warehouse_id: 1, unit_price: 10200.0, stock_qty: 18, reorder_level: 10, is_active: true, updated_at: '2026-12-01T08:00:00Z' },
    { product_id: 6, sku: 'SKU-3002', product_name: 'Crucial 32GB DDR5-5600 Kit', category_id: 3, supplier_id: 3, warehouse_id: 2, unit_price: 6800.0, stock_qty: 3, reorder_level: 6, is_active: true, updated_at: '2026-12-01T08:00:00Z' },
    { product_id: 7, sku: 'SKU-4001', product_name: 'APC Smart-UPS 1500VA', category_id: 4, supplier_id: 3, warehouse_id: 1, unit_price: 18900.0, stock_qty: 7, reorder_level: 4, is_active: true, updated_at: '2026-12-01T08:00:00Z' },
    { product_id: 8, sku: 'SKU-4002', product_name: 'Noctua NF-A12x25 PWM Fan', category_id: 4, supplier_id: 2, warehouse_id: 2, unit_price: 1950.0, stock_qty: 0, reorder_level: 10, is_active: true, updated_at: '2026-12-01T08:00:00Z' },
  ],
  stock_movements: [
    { movement_id: 1, product_id: 1, movement_type: 'IN', quantity: 24, reference_no: 'PO-2026-001', notes: 'Initial dock shipment', created_at: '2026-12-01T08:10:00Z' },
    { movement_id: 2, product_id: 2, movement_type: 'IN', quantity: 10, reference_no: 'PO-2026-002', notes: 'Keyboard batch', created_at: '2026-12-01T08:15:00Z' },
    { movement_id: 3, product_id: 2, movement_type: 'OUT', quantity: 4, reference_no: 'SO-2026-014', notes: 'Issued to dev team', created_at: '2026-12-01T09:00:00Z' },
    { movement_id: 4, product_id: 3, movement_type: 'IN', quantity: 4, reference_no: 'PO-2026-003', notes: 'Core switch restock', created_at: '2026-12-01T09:30:00Z' },
    { movement_id: 5, product_id: 6, movement_type: 'OUT', quantity: 2, reference_no: 'SO-2026-019', notes: 'Server RAM upgrade', created_at: '2026-12-01T10:00:00Z' },
    { movement_id: 6, product_id: 8, movement_type: 'ADJUSTMENT', quantity: 0, reference_no: 'ADJ-2026-001', notes: 'Cycle count zeroed out', created_at: '2026-12-01T10:30:00Z' },
  ],
};

export function loadInventoryState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(SEED_DATA);
    const parsed = JSON.parse(raw);
    if (!parsed?.products || !parsed?.stock_movements) return structuredClone(SEED_DATA);
    return parsed;
  } catch {
    return structuredClone(SEED_DATA);
  }
}

export function saveInventoryState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetInventoryState() {
  const fresh = structuredClone(SEED_DATA);
  saveInventoryState(fresh);
  return fresh;
}

export function exportProductsCSV(products, categories, warehouses) {
  const catMap = Object.fromEntries(categories.map((c) => [c.category_id, c.category_name]));
  const whMap = Object.fromEntries(warehouses.map((w) => [w.warehouse_id, w.warehouse_code]));
  const header = ['sku', 'product_name', 'category', 'warehouse', 'unit_price', 'stock_qty', 'reorder_level', 'status'];
  const rows = products.map((p) => {
    const status = p.stock_qty === 0 ? 'OUT_OF_STOCK' : p.stock_qty <= p.reorder_level ? 'LOW_STOCK' : 'OK';
    return [
      p.sku,
      `"${p.product_name.replace(/"/g, '""')}"`,
      `"${catMap[p.category_id] ?? ''}"`,
      whMap[p.warehouse_id] ?? '',
      p.unit_price.toFixed(2),
      p.stock_qty,
      p.reorder_level,
      status,
    ].join(',');
  });
  return [header.join(','), ...rows].join('\n');
}

export function exportMovementsSQL(movements, products) {
  const skuMap = Object.fromEntries(products.map((p) => [p.product_id, p.sku]));
  const lines = [
    '-- Synced Stock Movements Export (PostgreSQL)',
    '-- Generated from local-first Inventory UI',
    '',
  ];
  for (const m of movements) {
    const sku = skuMap[m.product_id] ?? 'UNKNOWN';
    const notes = (m.notes || '').replace(/'/g, "''");
    const ref = (m.reference_no || '').replace(/'/g, "''");
    lines.push(
      `INSERT INTO stock_movements (product_id, movement_type, quantity, reference_no, notes) ` +
      `VALUES ((SELECT product_id FROM products WHERE sku = '${sku}'), '${m.movement_type}', ${m.quantity}, '${ref}', '${notes}');`
    );
  }
  return lines.join('\n');
}
