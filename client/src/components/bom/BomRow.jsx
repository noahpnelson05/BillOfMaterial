import { useState } from 'react';

function EditableCell({ value, onSave, type = 'text', className = '', placeholder = '' }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const start = () => {
    setDraft(value !== null && value !== undefined ? String(value) : '');
    setEditing(true);
  };

  const commit = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (String(value ?? '') !== trimmed) {
      onSave(trimmed === '' ? null : (type === 'number' ? Number(trimmed) : trimmed));
    }
  };

  if (editing) {
    return (
      <input
        autoFocus
        type={type}
        min={type === 'number' ? '0' : undefined}
        step={type === 'number' ? 'any' : undefined}
        className={`border border-blue-400 rounded px-2 py-0.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
      />
    );
  }

  return (
    <span
      onClick={start}
      className={`cursor-pointer hover:bg-blue-50 rounded px-1 py-0.5 min-w-6 inline-block ${className}`}
      title="Click to edit"
    >
      {value !== null && value !== undefined && value !== '' ? value : <span className="text-gray-300">{placeholder || '—'}</span>}
    </span>
  );
}

export default function BomRow({ item, onUpdate, onRemove }) {
  const [removing, setRemoving] = useState(false);

  const handleUpdate = async (field, value) => {
    try {
      await onUpdate(item.id, { [field]: value });
    } catch (e) {
      console.error('Update failed:', e);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    try {
      await onRemove(item.id);
    } catch (e) {
      setRemoving(false);
    }
  };

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors group">
      <td className="px-4 py-3 font-mono text-xs text-gray-400">{item.sku || '—'}</td>
      <td className="px-4 py-3">
        <div className="font-medium text-gray-900">{item.part_name}</div>
        {item.part_description && <div className="text-xs text-gray-400">{item.part_description}</div>}
      </td>
      <td className="px-4 py-3">
        <span className="inline-block px-2 py-0.5 rounded text-xs bg-blue-50 text-blue-700">{item.category}</span>
      </td>
      <td className="px-4 py-3 text-gray-600 text-sm">{item.unit_of_measure}</td>
      <td className="px-4 py-3 text-right">
        <EditableCell
          value={item.quantity}
          type="number"
          onSave={v => v && v > 0 && handleUpdate('quantity', v)}
          className="text-right w-20"
        />
      </td>
      <td className="px-4 py-3 text-right">
        <EditableCell
          value={item.unit_cost_override}
          type="number"
          onSave={v => handleUpdate('unit_cost_override', v)}
          placeholder={`$${Number(item.catalog_unit_cost).toFixed(2)}`}
          className="text-right w-24"
        />
        {item.unit_cost_override !== null && (
          <div className="text-xs text-gray-400">catalog: ${Number(item.catalog_unit_cost).toFixed(2)}</div>
        )}
      </td>
      <td className="px-4 py-3 text-right font-semibold text-gray-900">
        ${Number(item.line_total).toFixed(2)}
      </td>
      <td className="px-4 py-3">
        <EditableCell
          value={item.notes}
          onSave={v => handleUpdate('notes', v)}
          placeholder="Add note..."
          className="text-sm text-gray-600 max-w-40 truncate"
        />
      </td>
      <td className="px-4 py-3 text-right opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleRemove}
          disabled={removing}
          className="text-red-400 hover:text-red-600 text-lg leading-none disabled:opacity-30"
          title="Remove item"
        >
          &times;
        </button>
      </td>
    </tr>
  );
}
