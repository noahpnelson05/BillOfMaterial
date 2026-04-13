import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects.js';
import Badge from '../components/ui/Badge.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

export default function Dashboard() {
  const { projects, loading, error, deleteProject } = useProjects();
  const [deletingProject, setDeletingProject] = useState(null);
  const navigate = useNavigate();

  const handleDelete = async () => {
    try {
      await deleteProject(deletingProject.id);
      setDeletingProject(null);
    } catch (e) {
      alert(e.message);
      setDeletingProject(null);
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your dock installation jobs</p>
        </div>
        <Link
          to="/projects/new"
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + New Project
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/3 mb-2" />
              <div className="h-4 bg-gray-100 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-red-600 text-sm py-10 text-center">{error}</div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🗂️</div>
          <h2 className="text-lg font-semibold text-gray-700 mb-2">No projects yet</h2>
          <p className="text-gray-500 text-sm mb-6">Create your first dock project to get started.</p>
          <Link to="/projects/new" className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
            + New Project
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-left">
                <th className="px-5 py-3 font-semibold text-gray-600">Project</th>
                <th className="px-5 py-3 font-semibold text-gray-600">Client</th>
                <th className="px-5 py-3 font-semibold text-gray-600">Location</th>
                <th className="px-5 py-3 font-semibold text-gray-600">Status</th>
                <th className="px-5 py-3 font-semibold text-gray-600 text-right">Items</th>
                <th className="px-5 py-3 font-semibold text-gray-600 text-right">Total Cost</th>
                <th className="px-5 py-3 font-semibold text-gray-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {projects.map(project => (
                <tr key={project.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <Link
                      to={`/projects/${project.id}`}
                      className="font-semibold text-blue-700 hover:text-blue-900 hover:underline"
                    >
                      {project.name}
                    </Link>
                    {project.description && (
                      <div className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{project.description}</div>
                    )}
                  </td>
                  <td className="px-5 py-4 text-gray-700">{project.client_name || <span className="text-gray-300">—</span>}</td>
                  <td className="px-5 py-4 text-gray-600">{project.location || <span className="text-gray-300">—</span>}</td>
                  <td className="px-5 py-4"><Badge status={project.status} /></td>
                  <td className="px-5 py-4 text-right text-gray-600">{project.item_count}</td>
                  <td className="px-5 py-4 text-right font-semibold text-gray-900">
                    ${Number(project.total_cost).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => navigate(`/projects/${project.id}`)}
                      className="text-blue-600 hover:text-blue-800 mr-3 text-xs font-medium"
                    >
                      Open
                    </button>
                    <button
                      onClick={() => setDeletingProject(project)}
                      className="text-red-500 hover:text-red-700 text-xs font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deletingProject && (
        <ConfirmDialog
          title="Delete Project"
          message={`Delete "${deletingProject.name}" and all its BOM items? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeletingProject(null)}
        />
      )}
    </div>
  );
}
