import { useState } from 'react';
import { useParts } from '../hooks/useParts.js';
import Modal from '../components/ui/Modal.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const CATEGORIES = ['Lumber', 'Decking', 'Flotation', 'Fasteners', 'Hardware', 'Anchoring', 'Electrical', 'Misc', 'General'];
const UNITS = ['ea', 'lf', 'sf', 'lb', 'box', 'bag', 'roll', 'set', 'hr'];

const EMPTY_FORM = { sku: '', name: '', description: '', category: 'General', unit_of_measure: 'ea', unit_cost: '' };

function PartForm({ initial, onSubmit, onCancel, loading, error }) {
  const [form, setForm] = useState(initial);
  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}>
      {error && <p className="text-red-600 text-sm mb-3 p-2 bg-red-50 rounded">{error}</p>}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.sku}
            onChange={e => set('sku', e.target.value)}
            placeholder="e.g. LBR-2x6x16"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.description}
            onChange={e => set('description', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.category}
            onChange={e => set('category', e.target.value)}
          >
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Unit of Measure</label>
          <select
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.unit_of_measure}
            onChange={e => set('unit_of_measure', e.target.value)}
          >
            {UNITS.map(u => <option key={u}>{u}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Unit Cost ($)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.unit_cost}
            onChange={e => set('unit_cost', e.target.value)}
            placeholder="0.00"
          />
        </div>
      </div>
      <div className="flex gap-3 justify-end mt-6">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50">
          {loading ? 'Saving...' : 'Save Part'}
        </button>
      </div>
    </form>
  );
}

export default function PartsLibrary() {
  const { parts, loading, error, createPart, updatePart, deletePart } = useParts();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editPart, setEditPart] = useState(null);
  const [deletingPart, setDeletingPart] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const filtered = parts.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
    const matchCat = !filterCat || p.category === filterCat;
    return matchSearch && matchCat;
  });

  const handleSubmit = async (form) => {
    setFormLoading(true);
    setFormError('');
    try {
      if (editPart) {
        await updatePart(editPart.id, form);
      } else {
        await createPart(form);
      }
      setShowModal(false);
      setEditPart(null);
    } catch (e) {
      setFormError(e.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deletePart(deletingPart.id);
      setDeletingPart(null);
    } catch (e) {
      alert(e.message);
      setDeletingPart(null);
    }
  };

  const openEdit = (part) => {
    setEditPart(part);
    setFormError('');
    setShowModal(true);
  };

  const openCreate = () => {
    setEditPart(null);
    setFormError('');
    setShowModal(true);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Parts Library</h1>
          <p className="text-sm text-gray-500 mt-0.5">{parts.length} parts in catalog</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Add Part
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5">
        <input
          className="flex-1 max-w-xs border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Search by name or SKU..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={filterCat}
          onChange={e => setFilterCat(e.target.value)}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-gray-500 text-sm py-10 text-center">Loading parts...</div>
      ) : error ? (
        <div className="text-red-600 text-sm py-10 text-center">{error}</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-left">
                <th className="px-4 py-3 font-semibold text-gray-600">SKU</th>
                <th className="px-4 py-3 font-semibold text-gray-600">Name</th>
                <th className="px-4 py-3 font-semibold text-gray-600">Category</th>
                <th className="px-4 py-3 font-semibold text-gray-600">Unit</th>
                <th className="px-4 py-3 font-semibold text-gray-600 text-right">Unit Cost</th>
                <th className="px-4 py-3 font-semibold text-gray-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">No parts found</td></tr>
              ) : filtered.map(part => (
                <tr key={part.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{part.sku || '—'}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {part.name}
                    {part.description && <div className="text-xs text-gray-400 font-normal">{part.description}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2 py-0.5 rounded text-xs bg-blue-50 text-blue-700">{part.category}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{part.unit_of_measure}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">${Number(part.unit_cost).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(part)} className="text-blue-600 hover:text-blue-800 mr-3 text-xs font-medium">Edit</button>
                    <button onClick={() => setDeletingPart(part)} className="text-red-500 hover:text-red-700 text-xs font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <Modal
          title={editPart ? 'Edit Part' : 'Add Part to Library'}
          onClose={() => { setShowModal(false); setEditPart(null); }}
          size="lg"
        >
          <PartForm
            initial={editPart ? {
              sku: editPart.sku || '',
              name: editPart.name,
              description: editPart.description || '',
              category: editPart.category,
              unit_of_measure: editPart.unit_of_measure,
              unit_cost: editPart.unit_cost,
            } : EMPTY_FORM}
            onSubmit={handleSubmit}
            onCancel={() => { setShowModal(false); setEditPart(null); }}
            loading={formLoading}
            error={formError}
          />
        </Modal>
      )}

      {/* Delete Confirm */}
      {deletingPart && (
        <ConfirmDialog
          title="Delete Part"
          message={`Delete "${deletingPart.name}"? This cannot be undone. Parts used in a BOM cannot be deleted.`}
          onConfirm={handleDelete}
          onCancel={() => setDeletingPart(null)}
        />
      )}
    </div>
  );
}
