export function KpiBar({ products, movements }) {
  const totalSkus = products.length;
  const totalUnits = products.reduce((sum, p) => sum + p.stock_qty, 0);
  const lowStockCount = products.filter((p) => p.stock_qty <= p.reorder_level).length;
  const inventoryValue = products.reduce((sum, p) => sum + p.stock_qty * p.unit_price, 0);

  const cards = [
    { label: 'TOTAL SKUS', value: totalSkus, sub: 'Active catalog items' },
    { label: 'TOTAL UNITS', value: totalUnits.toLocaleString(), sub: 'Across all warehouses' },
    {
      label: 'LOW / OUT STOCK',
      value: lowStockCount,
      sub: 'stock_qty <= reorder_level',
      alert: lowStockCount > 0,
    },
    {
      label: 'VALUATION (PHP)',
      value: `₱${inventoryValue.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sub: `${movements.length} logged movements`,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-800 border border-zinc-800">
      {cards.map((c) => (
        <div key={c.label} className="bg-zinc-950 p-4">
          <div className="text-[11px] font-mono tracking-wider text-zinc-400">{c.label}</div>
          <div className={`mt-1 text-2xl font-mono font-semibold ${c.alert ? 'text-amber-400' : 'text-zinc-100'}`}>
            {c.value}
          </div>
          <div className="mt-1 text-xs text-zinc-500">{c.sub}</div>
        </div>
      ))}
    </div>
  );
}
