import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client.js';

export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get('/api/projects');
      setProjects(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const createProject = async (body) => {
    const project = await api.post('/api/projects', body);
    setProjects(prev => [project, ...prev]);
    return project;
  };

  const deleteProject = async (id) => {
    await api.delete(`/api/projects/${id}`);
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  return { projects, loading, error, refetch: fetch, createProject, deleteProject };
}
