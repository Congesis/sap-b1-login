import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable';

export default function EntityList({ title, endpoint, query, primaryActionLabel, primaryActionTo }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rows, setRows] = useState([]);
  const apiBase = `${window.location.origin}/b1s/v1`;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const url = `${apiBase}/${endpoint}${query ? `?${query}` : ''}`;
        const res = await axios.get(url, {
          headers: { Accept: '*/*' },
          withCredentials: true,
        });
        const value = res.data?.value || res.data?.Value || res.data || [];
        setRows(Array.isArray(value) ? value : []);
      } catch (e) {
        setError(`Erro ao carregar: ${e?.response?.status || ''} ${e?.message || ''}`);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, query]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-3">
        <div />
        <div className="flex items-center gap-2">
          {primaryActionLabel && primaryActionTo && (
            <button
              className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              onClick={() => navigate(primaryActionTo)}
            >
              {primaryActionLabel}
            </button>
          )}
          <button
            className="px-3 py-2 border rounded"
            onClick={() => window.location.reload()}
          >
            Atualizar
          </button>
        </div>
      </div>
      {loading && <div className="mb-3">Carregando...</div>}
      {error && <div className="mb-3 text-red-600">{error}</div>}
      <DataTable title={title} data={rows} />
    </div>
  );
}
