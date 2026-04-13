import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects.js';

export default function NewProject() {
  const { createProject } = useProjects();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', client_name: '', location: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const project = await createProject(form);
      navigate(`/projects/${project.id}`);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-xl">
      <div className="mb-6">
        <Link to="/" className="text-sm text-blue-600 hover:text-blue-800">&larr; Back to Projects</Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">New Project</h1>
        <p className="text-sm text-gray-500">Fill in the details for your dock installation job.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {error && <p className="text-red-600 text-sm mb-4 p-2 bg-red-50 rounded">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Project Name *</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="e.g. Smith Residence Floating Dock"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client Name</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.client_name}
              onChange={e => set('client_name', e.target.value)}
              placeholder="e.g. John Smith"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location / Job Site</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.location}
              onChange={e => set('location', e.target.value)}
              placeholder="e.g. Lake Tahoe, CA"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description / Notes</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="e.g. 40ft floating dock with gangway, 2 cleats"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Link
              to="/"
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
