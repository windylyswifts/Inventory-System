import { useState } from 'react';
import { X } from 'lucide-react';

export function MovementModal({ product, onClose, onSubmit }) {
  const [movementType, setMovementType] = useState('IN');
  const [quantity, setQuantity] = useState(1);
  const [referenceNo, setReferenceNo] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  if (!product) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 0) {
      setError('Quantity must be a non-negative integer.');
      return;
    }
    if (movementType === 'OUT' && qty > product.stock_qty) {
      setError(`Insufficient stock: only ${product.stock_qty} units available.`);
      return;
    }
    onSubmit({
      product_id: product.product_id,
      movement_type: movementType,
      quantity: qty,
      reference_no: referenceNo.trim() || `${movementType}-${Date.now().toString().slice(-6)}`,
      notes: notes.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md border border-zinc-700 bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
          <div>
            <div className="text-xs font-mono text-emerald-400">{product.sku}</div>
            <h2 className="text-sm font-semibold text-zinc-100">{product.product_name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-zinc-800 p-1 text-zinc-400 hover:border-zinc-600 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          <div className="flex items-center justify-between border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-xs">
            <span className="text-zinc-400">Current Stock</span>
            <span className="font-mono font-semibold text-zinc-100">{product.stock_qty} units</span>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
              Movement Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['IN', 'OUT', 'ADJUSTMENT'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setMovementType(type);
                    setError('');
                  }}
                  className={`border py-1.5 text-xs font-mono ${
                    movementType === type
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
              {movementType === 'ADJUSTMENT' ? 'New Stock Quantity' : 'Quantity'}
            </label>
            <input
              type="number"
              min={movementType === 'ADJUSTMENT' ? 0 : 1}
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                setError('');
              }}
              className="w-full border border-zinc-800 bg-zinc-900 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
              Reference No.
            </label>
            <input
              type="text"
              placeholder="e.g. PO-2026-009 or SO-2026-021"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              className="w-full border border-zinc-800 bg-zinc-900 px-3 py-2 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
              Notes
            </label>
            <input
              type="text"
              placeholder="Optional audit note"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="border border-zinc-800 px-3 py-1.5 text-xs font-mono text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="border border-emerald-500 bg-emerald-500/15 px-4 py-1.5 text-xs font-mono font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              COMMIT MOVEMENT
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
