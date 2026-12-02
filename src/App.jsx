import { useEffect, useMemo, useState } from 'react';
import { Database, Download, RotateCcw, Search } from 'lucide-react';
import {
  exportMovementsSQL,
  exportProductsCSV,
  loadInventoryState,
  resetInventoryState,
  saveInventoryState,
} from './data/seedInventory';
import { KpiBar } from './components/KpiBar';
import { InventoryTable } from './components/InventoryTable';
import { MovementModal } from './components/MovementModal';
import { MovementsLog } from './components/MovementsLog';

function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [state, setState] = useState(() => loadInventoryState());
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    saveInventoryState(state);
  }, [state]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.products.filter((p) => {
      if (categoryFilter !== 'ALL' && p.category_id !== Number(categoryFilter)) return false;
      if (lowStockOnly && p.stock_qty > p.reorder_level) return false;
      if (!q) return true;
      return p.sku.toLowerCase().includes(q) || p.product_name.toLowerCase().includes(q);
    });
  }, [state.products, search, categoryFilter, lowStockOnly]);

  const handleCommitMovement = ({ product_id, movement_type, quantity, reference_no, notes }) => {
    setState((prev) => {
      const nextProducts = prev.products.map((p) => {
        if (p.product_id !== product_id) return p;
        let nextQty = p.stock_qty;
        if (movement_type === 'IN') nextQty += quantity;
        else if (movement_type === 'OUT') nextQty = Math.max(0, nextQty - quantity);
        else nextQty = quantity;
        return { ...p, stock_qty: nextQty, updated_at: new Date().toISOString() };
      });

      const nextMovement = {
        movement_id: (prev.stock_movements[0]?.movement_id ?? 0) + prev.stock_movements.length + 1,
        product_id,
        movement_type,
        quantity,
        reference_no,
        notes,
        created_at: new Date().toISOString(),
      };

      return {
        ...prev,
        products: nextProducts,
        stock_movements: [nextMovement, ...prev.stock_movements],
      };
    });
    setSelectedProduct(null);
  };

  const handleReset = () => {
    setState(resetInventoryState());
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-emerald-400" />
            <span className="font-mono text-sm font-semibold tracking-tight">INV//SYS</span>
            <span className="border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
              LOCAL-FIRST · 3NF MIRROR
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  'inventory_export.csv',
                  exportProductsCSV(state.products, state.categories, state.warehouses),
                  'text/csv;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-1.5 border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 hover:border-zinc-600"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  'stock_movements_sync.sql',
                  exportMovementsSQL(state.stock_movements, state.products)
                )
              }
              className="inline-flex items-center gap-1.5 border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 hover:border-emerald-500 hover:text-emerald-300"
            >
              <Download className="h-3.5 w-3.5" />
              SQL SYNC
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 font-mono text-[11px] text-zinc-400 hover:border-rose-500/60 hover:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              RESET SEED
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-5">
        <KpiBar products={state.products} movements={state.stock_movements} />

        <div className="flex flex-wrap items-center gap-2 border border-zinc-800 bg-zinc-900/40 p-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by SKU or product name..."
              className="w-full border border-zinc-800 bg-zinc-950 py-1.5 pl-8 pr-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 font-mono text-xs text-zinc-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">ALL CATEGORIES</option>
            {state.categories.map((c) => (
              <option key={c.category_id} value={c.category_id}>
                {c.category_name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setLowStockOnly((v) => !v)}
            className={`border px-3 py-1.5 font-mono text-xs ${
              lowStockOnly
                ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
            }`}
          >
            LOW STOCK ONLY
          </button>
        </div>

        <InventoryTable
          products={filteredProducts}
          categories={state.categories}
          warehouses={state.warehouses}
          onAdjust={setSelectedProduct}
        />

        <MovementsLog movements={state.stock_movements} products={state.products} />
      </main>

      <MovementModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onSubmit={handleCommitMovement}
      />
    </div>
  );
}
