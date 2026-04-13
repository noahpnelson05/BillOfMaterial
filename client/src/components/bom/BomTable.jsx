import BomRow from './BomRow.jsx';

export default function BomTable({ items, onUpdate, onRemove, onAddClick }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200 text-left">
            <th className="px-4 py-3 font-semibold text-gray-600">SKU</th>
            <th className="px-4 py-3 font-semibold text-gray-600">Part</th>
            <th className="px-4 py-3 font-semibold text-gray-600">Category</th>
            <th className="px-4 py-3 font-semibold text-gray-600">Unit</th>
            <th className="px-4 py-3 font-semibold text-gray-600 text-right">Qty</th>
            <th className="px-4 py-3 font-semibold text-gray-600 text-right">Unit Cost</th>
            <th className="px-4 py-3 font-semibold text-gray-600 text-right">Line Total</th>
            <th className="px-4 py-3 font-semibold text-gray-600">Notes</th>
            <th className="px-4 py-3 w-8" />
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={9} className="text-center py-12 text-gray-400">
                <div className="text-3xl mb-2">📋</div>
                <div className="text-sm">No items yet. Click <strong>+ Add Item</strong> to add parts from the library.</div>
              </td>
            </tr>
          ) : (
            items.map(item => (
              <BomRow key={item.id} item={item} onUpdate={onUpdate} onRemove={onRemove} />
            ))
          )}
        </tbody>
        {items.length > 0 && (
          <tfoot>
            <tr className="bg-gray-50 border-t border-gray-200 font-semibold">
              <td colSpan={6} className="px-4 py-3 text-gray-600 text-right">{items.length} item{items.length !== 1 ? 's' : ''}</td>
              <td className="px-4 py-3 text-right text-gray-900">
                ${items.reduce((s, i) => s + i.line_total, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        )}
      </table>
      <div className="px-4 py-3 border-t border-gray-100">
        <button
          onClick={onAddClick}
          className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
        >
          + Add Item
        </button>
      </div>
    </div>
  );
}
