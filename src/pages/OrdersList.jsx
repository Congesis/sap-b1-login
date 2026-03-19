import React from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function normalizeSapStatus(o) {
  const cancelled = o?.Cancelled ?? o?.Canceled;
  if (String(cancelled || '').toLowerCase().includes('yes')) return 'Cancelado';
  const raw = String(o?.DocumentStatus || '').toLowerCase();
  if (raw.includes('open')) return 'Aberto';
  if (raw.includes('close')) return 'Fechado';
  if (raw === 'o') return 'Aberto';
  if (raw === 'c') return 'Fechado';
  return o?.DocumentStatus || '';
}

function safeDateString(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString();
}

function downloadJson(filename, data) {
  const content = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function OrdersList({ source = 'local' }) {
  const navigate = useNavigate();
  const [orders, setOrders] = React.useState([]);
  const [ordersLoading, setOrdersLoading] = React.useState(false);
  const [ordersError, setOrdersError] = React.useState('');
  const [lastRequestUrl, setLastRequestUrl] = React.useState('');

  const [filters, setFilters] = React.useState({ status: '', dateFrom: '', dateTo: '' });
  const [filteredOrders, setFilteredOrders] = React.useState([]);
  const [search, setSearch] = React.useState('');
  const [sortBy, setSortBy] = React.useState('createdAt');
  const [sortDir, setSortDir] = React.useState('desc');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const isSap = source === 'sap';
  const apiBase = `${window.location.origin}/b1s/v1`;
  const [downloadingId, setDownloadingId] = React.useState(null);

  const loadOrders = React.useCallback(async () => {
    try {
      setOrdersLoading(true);
      setOrdersError('');
      if (isSap) {
        const url = `${apiBase}/Orders?$select=DocEntry,DocNum,CardCode,CardName,DocDate,DocTotal,DocumentStatus,Cancelled,SalesPersonCode,PaymentGroupCode&$orderby=DocEntry desc&$top=200`;
        setLastRequestUrl(url);
        const res = await axios.get(url, { headers: { Accept: '*/*' }, withCredentials: true });
        const raw = Array.isArray(res.data?.value) ? res.data.value : [];
        const normalized = raw.map((o) => ({
          id: o.DocEntry,
          createdAt: safeDateString(o.DocDate),
          status: normalizeSapStatus(o),
          total: Number(o.DocTotal || 0),
          header: {
            cardCode: o.CardCode,
            cardName: o.CardName,
          },
          seller: o.SalesPersonCode ?? '',
          paymentCondition: o.PaymentGroupCode ?? '',
          _sap: o,
        }));
        setOrders(normalized);
        setFilteredOrders(normalized);
      } else {
        setLastRequestUrl('/api/orders');
        const res = await axios.get('/api/orders', { headers: { Accept: 'application/json' } });
        const ordersData = Array.isArray(res.data?.data) ? res.data.data : [];
        setOrders(ordersData);
        setFilteredOrders(ordersData);
      }
    } catch (e) {
      const status = e?.response?.status || '';
      const details = e?.response?.data ? JSON.stringify(e.response.data, null, 2) : (e?.message || '');
      const nextError = `Falha ao carregar pedidos: ${status}\n${details}`;
      setOrdersError(nextError);
      setOrders([]);
      setFilteredOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  }, [apiBase, isSap]);

  const applyFilters = React.useCallback(() => {
    let filtered = [...orders];
    if (filters.status) filtered = filtered.filter((o) => o.status === filters.status);
    if (filters.dateFrom) {
      const from = new Date(filters.dateFrom);
      filtered = filtered.filter((o) => new Date(o.createdAt) >= from);
    }
    if (filters.dateTo) {
      const to = new Date(filters.dateTo);
      to.setHours(23, 59, 59, 999);
      filtered = filtered.filter((o) => new Date(o.createdAt) <= to);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter((o) =>
        String(o.header?.cardCode || '').toLowerCase().includes(q) ||
        String(o.header?.cardName || '').toLowerCase().includes(q)
      );
    }
    const getVal = (o) => {
      switch (sortBy) {
        case 'id': return Number(o.id || 0);
        case 'cardName': return String(o.header?.cardName || '');
        case 'total': return Number(o.total || 0);
        case 'status': return String(o.status || '');
        case 'createdAt': default: return new Date(o.createdAt).getTime();
      }
    };
    filtered.sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    setFilteredOrders(filtered);
  }, [orders, filters, search, sortBy, sortDir]);

  React.useEffect(() => { loadOrders(); }, [loadOrders]);
  React.useEffect(() => { applyFilters(); }, [orders, filters, search, sortBy, sortDir, applyFilters]);
  React.useEffect(() => { setPage(1); }, [filters, search]);

  const toggleSort = (key) => {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('desc');
    }
  };

  const downloadSapOrderJson = async (docEntry) => {
    try {
      setDownloadingId(docEntry);
      const url = `${apiBase}/Orders(${docEntry})`;
      const res = await axios.get(url, { headers: { Accept: '*/*' }, withCredentials: true });
      downloadJson(`sap-order-${docEntry}.json`, res.data);
    } catch (e) {
      const status = e?.response?.status || '';
      const details = e?.response?.data ? JSON.stringify(e.response.data, null, 2) : (e?.message || '');
      alert(`Falha ao baixar JSON do pedido: ${status}\n${details}`);
    } finally {
      setDownloadingId(null);
    }
  };

  const downloadSapPostPayload = (docEntry) => {
    const key = `sapOrderPayload:${docEntry}`;
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      alert(`Payload do POST não encontrado localmente para DocEntry ${docEntry}. Ele só fica disponível no navegador que criou o pedido.`);
      return;
    }
    downloadJson(`sap-order-${docEntry}-post-payload.json`, raw);
  };

  return (
    <div className="max-w-[1600px] mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">{isSap ? 'Pedidos de Vendas' : 'Pedidos lançados'}</h1>
        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por cliente ou código..."
            className="px-3 py-2 border rounded w-64"
          />
          <button className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700" onClick={() => navigate('/sales-order/new')}>{isSap ? 'Novo pedido' : 'Novo lançamento'}</button>
          <button className="px-3 py-2 border rounded" onClick={loadOrders}>Atualizar</button>
        </div>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Filtros</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={filters.status} onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))} className="w-full px-3 py-2 border rounded">
              <option value="">Todos</option>
              {isSap ? (
                <>
                  <option value="Aberto">Aberto</option>
                  <option value="Fechado">Fechado</option>
                  <option value="Cancelado">Cancelado</option>
                </>
              ) : (
                <>
                  <option value="Aguardando Faturamento">Aguardando Faturamento</option>
                  <option value="Faturado">Faturado</option>
                  <option value="Cancelado">Cancelado</option>
                </>
              )}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data de</label>
            <input type="date" value={filters.dateFrom} onChange={(e) => setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))} className="w-full px-3 py-2 border rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data até</label>
            <input type="date" value={filters.dateTo} onChange={(e) => setFilters((prev) => ({ ...prev, dateTo: e.target.value }))} className="w-full px-3 py-2 border rounded" />
          </div>
          <div className="flex items-end">
            <button className="px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700" onClick={() => setFilters({ status: '', dateFrom: '', dateTo: '' })}>Limpar</button>
          </div>
        </div>
      </div>

      {ordersError && (
        <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm text-red-800">
              {isSap ? 'Erro ao carregar pedidos do SAP.' : 'Erro ao carregar pedidos.'}
              {isSap && <span className="ml-2">Se necessário, faça login novamente.</span>}
            </div>
            <div className="flex items-center gap-2">
              {isSap && (
                <button className="px-3 py-2 border rounded" onClick={() => navigate('/')}>
                  Ir para Login
                </button>
              )}
              <button className="px-3 py-2 bg-red-700 text-white rounded" onClick={loadOrders}>
                Tentar novamente
              </button>
            </div>
          </div>
          {lastRequestUrl && (
            <div className="mt-2 text-xs text-red-700 break-all">
              URL: {lastRequestUrl}
            </div>
          )}
          <pre className="mt-3 text-xs text-red-800 whitespace-pre-wrap">{ordersError}</pre>
        </div>
      )}

      {!ordersLoading && !ordersError && filteredOrders.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded p-4 mb-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-yellow-800">{isSap ? 'Nenhum pedido encontrado no SAP com os filtros atuais.' : 'Nenhum pedido lançado ainda. Inicie um novo pedido para começar.'}</p>
            <button onClick={() => navigate('/sales-order/new')} className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">{isSap ? 'Novo pedido' : 'Novo lançamento'}</button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto lg:overflow-visible border rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-2 py-2 border-b cursor-pointer" onClick={() => toggleSort('id')}># {sortBy === 'id' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
              <th className="text-left px-2 py-2 border-b cursor-pointer" onClick={() => toggleSort('cardName')}>Cliente {sortBy === 'cardName' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
              <th className="text-left px-2 py-2 border-b">Vendedor</th>
              <th className="text-left px-2 py-2 border-b">Prioridade</th>
              <th className="text-left px-2 py-2 border-b">Pagamento</th>
              <th className="text-left px-2 py-2 border-b cursor-pointer" onClick={() => toggleSort('total')}>Total {sortBy === 'total' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
              <th className="text-left px-2 py-2 border-b cursor-pointer" onClick={() => toggleSort('status')}>Status {sortBy === 'status' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
              <th className="text-left px-2 py-2 border-b cursor-pointer" onClick={() => toggleSort('createdAt')}>Criado em {sortBy === 'createdAt' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
              <th className="px-2 py-2 border-b">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize).map((o) => (
              <tr key={o.id} className="odd:bg-white even:bg-gray-50">
                <td className="px-2 py-2 border-b">{o.id}</td>
                <td className="px-2 py-2 border-b">{o.header?.cardCode} — {o.header?.cardName}</td>
                <td className="px-2 py-2 border-b">{o.seller || '-'}</td>
                <td className="px-2 py-2 border-b">{o.priority || '-'}</td>
                <td className="px-2 py-2 border-b">{o.paymentCondition || '-'}</td>
                <td className="px-2 py-2 border-b">R$ {Number(o.total || 0).toFixed(2)}</td>
                <td className="px-2 py-2 border-b">{o.status}</td>
                <td className="px-2 py-2 border-b">{o.createdAt ? new Date(o.createdAt).toLocaleString() : '-'}</td>
                <td className="px-2 py-2 border-b text-right">
                  <div className="flex gap-2 justify-end">
                    {isSap ? (
                      <>
                        <button
                          className="px-2 py-1 bg-blue-600 text-white rounded"
                          onClick={() => navigate(`/sales-order/view/${o.id}`)}
                        >
                          Visualizar
                        </button>
                        <button
                          className="px-2 py-1 bg-indigo-600 text-white rounded disabled:opacity-50"
                          disabled={downloadingId === o.id}
                          onClick={() => downloadSapOrderJson(o.id)}
                        >
                          {downloadingId === o.id ? 'Baixando...' : 'Baixar JSON'}
                        </button>
                        <button
                          className="px-2 py-1 bg-amber-600 text-white rounded"
                          onClick={() => downloadSapPostPayload(o.id)}
                        >
                          Baixar POST
                        </button>
                        <a
                          href={`/b1s/v1/Orders(${o.id})`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 bg-gray-700 text-white rounded hover:bg-gray-800 text-center"
                        >
                          Ver JSON
                        </a>
                      </>
                    ) : (
                      <>
                        <button className="px-2 py-1 bg-blue-600 text-white rounded" onClick={() => navigate(`/orders/${o.id}`)}>Ver</button>
                        <a
                          href={`/orders/${o.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-center"
                        >
                          Link
                        </a>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr><td colSpan={9} className="px-3 py-4 text-center text-gray-500">Nenhum pedido encontrado</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Itens por página</span>
          <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="border rounded px-2 py-1">
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 border rounded disabled:opacity-50" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Anterior</button>
          <span className="text-sm">Página {page} de {Math.max(1, Math.ceil(filteredOrders.length / pageSize))}</span>
          <button className="px-3 py-1 border rounded disabled:opacity-50" disabled={page >= Math.ceil(filteredOrders.length / pageSize)} onClick={() => setPage((p) => Math.min(Math.ceil(filteredOrders.length / pageSize), p + 1))}>Próximo</button>
        </div>
      </div>
    </div>
  );
}
