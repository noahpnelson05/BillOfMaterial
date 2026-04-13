import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client.js';

export function useProject(id) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.get(`/api/projects/${id}`);
      setProject(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);

  const updateProject = async (body) => {
    const updated = await api.put(`/api/projects/${id}`, body);
    setProject(updated);
    return updated;
  };

  return { project, loading, error, refetch: fetch, updateProject };
}
