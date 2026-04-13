import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client.js';

export function useParts(params = {}) {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const buildUrl = (p) => {
    const qs = new URLSearchParams();
    if (p.q) qs.set('q', p.q);
    if (p.category) qs.set('category', p.category);
    return `/api/parts${qs.toString() ? '?' + qs.toString() : ''}`;
  };

  const fetch = useCallback(async (overrideParams) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get(buildUrl(overrideParams ?? params));
      setParts(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  useEffect(() => { fetch(); }, [fetch]);

  const createPart = async (body) => {
    const part = await api.post('/api/parts', body);
    setParts(prev => [...prev, part].sort((a, b) => a.name.localeCompare(b.name)));
    return part;
  };

  const updatePart = async (id, body) => {
    const updated = await api.put(`/api/parts/${id}`, body);
    setParts(prev => prev.map(p => p.id === id ? updated : p));
    return updated;
  };

  const deletePart = async (id) => {
    await api.delete(`/api/parts/${id}`);
    setParts(prev => prev.filter(p => p.id !== id));
  };

  return { parts, loading, error, refetch: fetch, createPart, updatePart, deletePart };
}
