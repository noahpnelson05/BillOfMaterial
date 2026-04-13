import { useState } from 'react';
import { useParts } from '../../hooks/useParts.js';
import Modal from '../ui/Modal.jsx';

const CATEGORIES = ['', 'Lumber', 'Decking', 'Flotation', 'Fasteners', 'Hardware', 'Anchoring', 'Electrical', 'Misc', 'General'];

export default function AddItemModal({ onAdd, onClose }) {
  const { parts, loading } = useParts();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [selectedPart, setSelectedPart] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [costOverride, setCostOverride] = useState('');
  const [notes, setNotes] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const filtered = parts.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
    const matchCat = !filterCat || p.category === filterCat;
    return matchSearch && matchCat;
  });

  const handleAdd = async () => {
    if (!selectedPart) return;
    if (!quantity || Number(quantity) <= 0) { setError('Quantity must be > 0'); return; }
    setAdding(true);
    setError('');
    try {
      await onAdd({
        part_id: selectedPart.id,
        quantity: Number(quantity),
        unit_cost_override: costOverride !== '' ? Number(costOverride) : null,
        notes: notes || null,
      });
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <Modal title="Add Item to BOM" onClose={onClose} size="xl">
      <div className="flex gap-4 h-96">
        {/* Part picker */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex gap-2 mb-3">
            <input
              className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Search name or SKU..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoFocus
            />
            <select
              className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filterCat}
              onChange={e => setFilterCat(e.target.value)}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All Categories'}</option>)}
            </select>
          </div>
          <div className="flex-1 overflow-y-auto border border-gray-200 rounded-lg">
            {loading ? (
              <div className="text-center py-8 text-gray-400 text-sm">Loading parts...</div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">No parts match your search</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-gray-600">Name</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-600">Cat.</th>
                    <th className="px-3 py-2 text-right font-medium text-gray-600">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map(part => (
                    <tr
                      key={part.id}
                      onClick={() => setSelectedPart(part)}
                      className={`cursor-pointer transition-colors ${
                        selectedPart?.id === part.id
                          ? 'bg-blue-50 border-l-2 border-blue-500'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <td className="px-3 py-2">
                        <div className="font-medium text-gray-900">{part.name}</div>
                        {part.sku && <div className="text-xs text-gray-400 font-mono">{part.sku}</div>}
                      </td>
                      <td className="px-3 py-2 text-xs text-gray-500">{part.category}</td>
                      <td className="px-3 py-2 text-right text-gray-700">${Number(part.unit_cost).toFixed(2)}/{part.unit_of_measure}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Details panel */}
        <div className="w-56 shrink-0 flex flex-col gap-3">
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 min-h-20">
            {selectedPart ? (
              <>
                <div className="font-semibold text-gray-900 text-sm">{selectedPart.name}</div>
                <div className="text-xs text-gray-500 mt-1">{selectedPart.category} · {selectedPart.unit_of_measure}</div>
                <div className="text-sm text-blue-700 font-medium mt-1">${Number(selectedPart.unit_cost).toFixed(2)} / {selectedPart.unit_of_measure}</div>
              </>
            ) : (
              <div className="text-xs text-gray-400 text-center py-3">Select a part from the list</div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Quantity *</label>
            <input
              type="number"
              min="0.01"
              step="any"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Unit Cost Override
              <span className="text-gray-400 font-normal ml-1">(leave blank for catalog price)</span>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={costOverride}
              onChange={e => setCostOverride(e.target.value)}
              placeholder={selectedPart ? `$${Number(selectedPart.unit_cost).toFixed(2)}` : ''}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Notes</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Optional note..."
            />
          </div>

          {selectedPart && quantity && (
            <div className="text-right text-sm font-semibold text-blue-800">
              Line total: ${(Number(quantity) * (costOverride !== '' ? Number(costOverride) : Number(selectedPart.unit_cost))).toFixed(2)}
            </div>
          )}

          {error && <p className="text-red-600 text-xs">{error}</p>}

          <button
            onClick={handleAdd}
            disabled={!selectedPart || adding}
            className="mt-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-40 transition-colors"
          >
            {adding ? 'Adding...' : 'Add to BOM'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
