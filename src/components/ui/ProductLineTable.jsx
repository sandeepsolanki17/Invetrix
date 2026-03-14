import { Plus, X } from 'lucide-react';
import Button from './Button';

export default function ProductLineTable({ lines = [], onChange, products = [] }) {
  const handleLineChange = (index, field, value) => {
    const updated = lines.map((line, i) => {
      if (i !== index) return line;
      const newLine = { ...line, [field]: value };
      if (field === 'productId') {
        const product = products.find((p) => p.id === value);
        if (product) {
          newLine.name = product.name;
          newLine.sku = product.sku;
          newLine.unit = product.unit;
        }
      }
      return newLine;
    });
    onChange(updated);
  };

  const addLine = () => {
    onChange([...lines, { productId: '', name: '', sku: '', qty: 1, expectedQty: 1, receivedQty: 0, unit: '', notes: '' }]);
  };

  const removeLine = (index) => {
    if (lines.length <= 1) return;
    onChange(lines.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-brand-border">
              <th className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-2">Product</th>
              <th className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-2 w-24">Qty</th>
              <th className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-2 w-20">Unit</th>
              <th className="text-left text-[11px] uppercase tracking-wider text-text-muted font-bold py-2 px-2">Notes</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, i) => (
              <tr key={i} className="border-b border-brand-border/50">
                <td className="py-2 px-2">
                  <select
                    value={line.productId}
                    onChange={(e) => handleLineChange(i, 'productId', e.target.value)}
                    className="w-full h-9 rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm px-3 focus:outline-none focus:border-accent"
                  >
                    <option value="">Select product...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                    ))}
                  </select>
                </td>
                <td className="py-2 px-2">
                  <input
                    type="number"
                    min="1"
                    value={line.qty || line.expectedQty || 1}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10) || 1;
                      handleLineChange(i, 'qty', val);
                      handleLineChange(i, 'expectedQty', val);
                    }}
                    className="w-full h-9 rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm px-3 focus:outline-none focus:border-accent"
                  />
                </td>
                <td className="py-2 px-2">
                  <span className="text-text-muted">{line.unit || '—'}</span>
                </td>
                <td className="py-2 px-2">
                  <input
                    type="text"
                    value={line.notes || ''}
                    onChange={(e) => handleLineChange(i, 'notes', e.target.value)}
                    placeholder="Optional notes"
                    className="w-full h-9 rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm px-3 placeholder:text-text-subtle focus:outline-none focus:border-accent"
                  />
                </td>
                <td className="py-2 px-2">
                  <button
                    onClick={() => removeLine(i)}
                    disabled={lines.length <= 1}
                    aria-label="Remove line"
                    className="p-1.5 rounded-lg text-text-subtle hover:text-danger hover:bg-danger/10 transition-colors disabled:opacity-30"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button variant="ghost" size="sm" icon={Plus} onClick={addLine} className="mt-3">
        Add Line
      </Button>
    </div>
  );
}
