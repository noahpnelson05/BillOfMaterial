export default function CostSummary({ items, projectTotal }) {
  return (
    <div className="bg-blue-50 rounded-xl border border-blue-100 p-5 min-w-64">
      <h3 className="text-sm font-semibold text-blue-900 mb-3 uppercase tracking-wide">Cost Summary</h3>
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Line items</span>
          <span className="font-medium">{items.length}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Total qty</span>
          <span className="font-medium">{items.reduce((s, i) => s + i.quantity, 0).toLocaleString()}</span>
        </div>
        <div className="border-t border-blue-200 my-2" />
        <div className="flex justify-between text-base font-bold text-blue-900">
          <span>Total Cost</span>
          <span>${projectTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
      </div>
    </div>
  );
}
