export function MovementsLog({ movements, products }) {
  const productMap = Object.fromEntries(products.map((p) => [p.product_id, p]));

  return (
    <div className="border border-zinc-800 bg-zinc-950">
      <div className="border-b border-zinc-800 bg-zinc-900/60 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
        Recent Stock Movements (Audit Log)
      </div>
      <div className="divide-y divide-zinc-800/80 max-h-64 overflow-y-auto">
        {movements.slice(0, 15).map((m) => {
          const prod = productMap[m.product_id];
          const badgeColor =
            m.movement_type === 'IN'
              ? 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10'
              : m.movement_type === 'OUT'
              ? 'border-rose-500/40 text-rose-300 bg-rose-500/10'
              : 'border-sky-500/40 text-sky-300 bg-sky-500/10';

          return (
            <div key={m.movement_id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
              <div className="flex items-center gap-2.5">
                <span className={`border px-1.5 py-0.5 font-mono text-[10px] ${badgeColor}`}>
                  {m.movement_type}
                </span>
                <span className="font-mono text-emerald-400">{prod?.sku ?? 'SKU'}</span>
                <span className="text-zinc-200">{prod?.product_name ?? 'Unknown'}</span>
                {m.notes && <span className="text-zinc-500">— {m.notes}</span>}
              </div>
              <div className="flex items-center gap-4 font-mono text-[11px] text-zinc-400">
                <span>QTY: <strong className="text-zinc-200">{m.quantity}</strong></span>
                <span>{m.reference_no}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
