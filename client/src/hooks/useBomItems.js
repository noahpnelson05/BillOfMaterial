import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client.js';

export function useBomItems(projectId) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.get(`/api/projects/${projectId}/items`);
      setItems(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { fetch(); }, [fetch]);

  const projectTotal = items.reduce((sum, i) => sum + (i.line_total || 0), 0);

  const addItem = async (body) => {
    const item = await api.post(`/api/projects/${projectId}/items`, body);
    setItems(prev => [...prev, item]);
    return item;
  };

  const updateItem = async (id, body) => {
    const updated = await api.put(`/api/bom-items/${id}`, body);
    setItems(prev => prev.map(i => i.id === id ? updated : i));
    return updated;
  };

  const removeItem = async (id) => {
    await api.delete(`/api/bom-items/${id}`);
    setItems(prev => prev.filter(i => i.id !== id));
  };

  return { items, loading, error, projectTotal, refetch: fetch, addItem, updateItem, removeItem };
}
