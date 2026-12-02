import { ArrowUpDown } from 'lucide-react';

function StatusPill({ qty, reorder }) {
  if (qty === 0) {
    return (
      <span className="inline-block border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] text-rose-300">
        OUT
      </span>
    );
  }
  if (qty <= reorder) {
    return (
      <span className="inline-block border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
        LOW
      </span>
    );
  }
  return (
    <span className="inline-block border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
      OK
    </span>
  );
}

export function InventoryTable({ products, categories, warehouses, onAdjust }) {
  const catMap = Object.fromEntries(categories.map((c) => [c.category_id, c.category_name]));
  const whMap = Object.fromEntries(warehouses.map((w) => [w.warehouse_id, w.warehouse_code]));

  if (products.length === 0) {
    return (
      <div className="border border-zinc-800 bg-zinc-950 p-8 text-center font-mono text-xs text-zinc-500">
        NO MATCHING SKUS IN LOCAL STORE
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-zinc-800 bg-zinc-950">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-zinc-800 bg-zinc-900/60 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            <th className="px-3 py-2.5">SKU</th>
            <th className="px-3 py-2.5">Product</th>
            <th className="px-3 py-2.5">Category</th>
            <th className="px-3 py-2.5">WH</th>
            <th className="px-3 py-2.5 text-right">Unit Price</th>
            <th className="px-3 py-2.5 text-right">Stock</th>
            <th className="px-3 py-2.5 text-right">Reorder</th>
            <th className="px-3 py-2.5">Status</th>
            <th className="px-3 py-2.5 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/80">
          {products.map((p) => (
            <tr key={p.product_id} className="hover:bg-zinc-900/40">
              <td className="px-3 py-2.5 font-mono text-emerald-400">{p.sku}</td>
              <td className="px-3 py-2.5 font-medium text-zinc-100">{p.product_name}</td>
              <td className="px-3 py-2.5 text-zinc-400">{catMap[p.category_id]}</td>
              <td className="px-3 py-2.5 font-mono text-zinc-400">{whMap[p.warehouse_id]}</td>
              <td className="px-3 py-2.5 text-right font-mono text-zinc-300">
                ₱{p.unit_price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
              </td>
              <td className="px-3 py-2.5 text-right font-mono font-semibold text-zinc-100">{p.stock_qty}</td>
              <td className="px-3 py-2.5 text-right font-mono text-zinc-500">{p.reorder_level}</td>
              <td className="px-3 py-2.5">
                <StatusPill qty={p.stock_qty} reorder={p.reorder_level} />
              </td>
              <td className="px-3 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => onAdjust(p)}
                  className="inline-flex items-center gap-1 border border-zinc-700 bg-zinc-900 px-2 py-1 font-mono text-[11px] text-zinc-300 hover:border-emerald-500 hover:text-emerald-300"
                >
                  <ArrowUpDown className="h-3 w-3" />
                  MOVE
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
