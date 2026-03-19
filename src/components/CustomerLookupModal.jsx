import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Modal from './Modal';

export default function CustomerLookupModal({ open, onClose, onSelect }) {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const apiBase = `${window.location.origin}/b1s/v1`;

  useEffect(() => {
    if (!open) return;
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const url = `${apiBase}/BusinessPartners?$select=CardCode,CardName&$top=100`;
        const res = await axios.get(url, { headers: { Accept: 'application/json' }, withCredentials: true });
        setRows(res.data?.value || []);
      } catch (e) {
        console.error('Falha ao buscar parceiros:', e);
        setError('Não foi possível carregar clientes.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return rows.filter((r) => (
      String(r.CardCode || '').toLowerCase().includes(q) ||
      String(r.CardName || '').toLowerCase().includes(q)
    ));
  }, [rows, query]);

  return (
    <Modal title="Buscar Clientes" open={open} onClose={onClose}>
      <div className="mb-3 flex gap-2">
        <input className="border rounded px-3 py-2 flex-1" placeholder="Filtrar por código/nome" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {loading && <div>Carregando...</div>}
      {error && <div className="text-red-600">{error}</div>}
      <div className="overflow-auto border rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-3 py-2 border-b">Código</th>
              <th className="text-left px-3 py-2 border-b">Nome</th>
              {/* Removido: Lista de Preços */}
              <th className="px-3 py-2 border-b">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.CardCode} className="odd:bg-white even:bg-gray-50">
                <td className="px-3 py-2 border-b">{r.CardCode}</td>
                <td className="px-3 py-2 border-b">{r.CardName}</td>
                {/* Sem coluna de Lista de Preços */}
                <td className="px-3 py-2 border-b text-right">
                  <button className="px-2 py-1 bg-blue-600 text-white rounded" onClick={() => {
                    onSelect && onSelect({
                      code: r.CardCode,
                      name: r.CardName,
                    });
                    onClose && onClose();
                  }}>Selecionar</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={3} className="px-3 py-4 text-center text-gray-500">Nenhum cliente encontrado</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}