import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProject } from '../hooks/useProject.js';
import { useBomItems } from '../hooks/useBomItems.js';
import BomTable from '../components/bom/BomTable.jsx';
import AddItemModal from '../components/bom/AddItemModal.jsx';
import CostSummary from '../components/bom/CostSummary.jsx';
import Badge from '../components/ui/Badge.jsx';

const STATUS_OPTIONS = ['draft', 'in_progress', 'complete', 'cancelled'];

function ProjectMeta({ project, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const startEdit = () => {
    setForm({
      name: project.name,
      client_name: project.client_name || '',
      location: project.location || '',
      description: project.description || '',
    });
    setEditing(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      await onUpdate(form);
      setEditing(false);
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Project Name</label>
            <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Client</label>
            <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.client_name} onChange={e => setForm(p => ({ ...p, client_name: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Location</label>
            <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={save} disabled={saving} className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button onClick={() => setEditing(false)} className="px-4 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 flex items-start justify-between gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-600">
        {project.client_name && <span><span className="font-medium text-gray-800">Client:</span> {project.client_name}</span>}
        {project.location && <span><span className="font-medium text-gray-800">Location:</span> {project.location}</span>}
        {project.description && <span className="w-full text-gray-500 text-xs mt-1">{project.description}</span>}
      </div>
      <button onClick={startEdit} className="text-xs text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap shrink-0">
        Edit Details
      </button>
    </div>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { project, loading: projLoading, error: projError, updateProject } = useProject(id);
  const { items, loading: itemsLoading, projectTotal, addItem, updateItem, removeItem } = useBomItems(id);
  const [showAddModal, setShowAddModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const handleStatusChange = async (e) => {
    setUpdatingStatus(true);
    try {
      await updateProject({ status: e.target.value });
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (projLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-4 bg-gray-100 rounded w-1/4" />
          <div className="h-64 bg-gray-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (projError || !project) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 mb-4">{projError || 'Project not found'}</p>
        <button onClick={() => navigate('/')} className="text-blue-600 hover:underline text-sm">← Back to Projects</button>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <Link to="/" className="text-xs text-blue-600 hover:text-blue-800 font-medium">&larr; Projects</Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">{project.name}</h1>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <select
            value={project.status}
            onChange={handleStatusChange}
            disabled={updatingStatus}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
            ))}
          </select>
          <Badge status={project.status} />
          <a
            href={`/api/projects/${id}/export/pdf`}
            className="px-3 py-1.5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
            download
          >
            ↓ PDF
          </a>
          <a
            href={`/api/projects/${id}/export/excel`}
            className="px-3 py-1.5 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
            download
          >
            ↓ Excel
          </a>
        </div>
      </div>

      {/* Meta */}
      <ProjectMeta project={project} onUpdate={updateProject} />

      {/* BOM + Summary */}
      <div className="flex gap-6 items-start">
        <div className="flex-1 min-w-0">
          {itemsLoading ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 animate-pulse">
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => <div key={i} className="h-8 bg-gray-100 rounded" />)}
              </div>
            </div>
          ) : (
            <BomTable
              items={items}
              onUpdate={updateItem}
              onRemove={removeItem}
              onAddClick={() => setShowAddModal(true)}
            />
          )}
        </div>
        <div className="shrink-0">
          <CostSummary items={items} projectTotal={projectTotal} />
        </div>
      </div>

      {showAddModal && (
        <AddItemModal
          onAdd={addItem}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}
