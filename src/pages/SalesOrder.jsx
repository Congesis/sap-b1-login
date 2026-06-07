import React, { useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import CustomerLookupModal from '../components/CustomerLookupModal';
import ItemLookupModal from '../components/ItemLookupModal';
import ManufacturerLookupModal from '../components/ManufacturerLookupModal';
// Modal removido do SalesOrder; visualização dedicada em OrderView

export default function SalesOrder() {
  const navigate = useNavigate();
  const { docEntry } = useParams();
  const isViewMode = Boolean(docEntry);
  const apiBase = `${window.location.origin}/b1s/v1`;
  const [activeHeaderTab, setActiveHeaderTab] = useState('cliente');
  const [activeItemsTab, setActiveItemsTab] = useState('itens');

  const [customerModal, setCustomerModal] = useState(false);
  const [itemModal, setItemModal] = useState(false);
  const [manufacturerModal, setManufacturerModal] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState('');
  const [viewMeta, setViewMeta] = useState({ docEntry: '', docNum: '' });

  // Header form state
  const initialHeader = {
    cardCode: '',
    cardName: '',
    contactPerson: '',
    priceListCode: '',
    controlNumber: '',
    postingDate: '',
    dueDate: '',
    docDate: '',
    statusText: '',
    tenderNumber: '',
    managerApproval: '',
    objIntegrated: '',
    userObservations: '',
    priority: '',
    salesperson: '',
    ownerUser: '',
    mainUsage: '',
    paymentTerm: '',
    paymentMethod: '',
  };
  const [header, setHeader] = useState(initialHeader);

  const [items, setItems] = useState([]);
  const total = useMemo(() => items.reduce((sum, it) => sum + Number(it.lineTotal || 0), 0), [items]);

  const setHeaderField = (k, v) => setHeader((h) => ({ ...h, [k]: v }));

  const addItem = () => {
    if (isViewMode) return;
    const nextNo = (items[items.length - 1]?.lineNo || 0) + 1;
    setItems((arr) => [...arr, {
      lineNo: nextNo,
      itemCode: '',
      itemName: '',
      freeText: '',
      details: '',
      manufacturer: '',
      quantity: 1,
      unitPrice: 0,
      negotiatedPrice: 0,
      lineTotal: 0,
    }]);
  };

  const updateItem = (idx, patch) => {
    if (isViewMode) return;
    setItems((arr) => arr.map((it, i) => {
      if (i !== idx) return it;
      const next = { ...it, ...patch };
      const qty = Number(next.quantity || 0);
      const price = Number(next.negotiatedPrice || next.unitPrice || 0);
      next.lineTotal = qty * price;
      return next;
    }));
  };

  const deleteItem = (idx) => {
    if (isViewMode) return;
    setItems((arr) => arr.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (isViewMode) return;
    const today = new Date().toISOString().slice(0, 10);
    const docDate = header.docDate || header.postingDate || today;
    const docDueDate = header.dueDate || docDate;

    if (!header.cardCode) {
      alert('Informe o cliente (CardCode) antes de salvar.');
      return;
    }
    const validLines = (items || []).filter((it) => String(it.itemCode || '').trim());
    if (validLines.length === 0) {
      alert('Adicione ao menos 1 item com ItemCode antes de salvar.');
      return;
    }

    const sapPayload = {
      DocType: 'dDocument_Items',
      CardCode: header.cardCode,
      DocDate: docDate,
      DocDueDate: docDueDate,
      TaxDate: docDate,
      NumAtCard: header.controlNumber || header.tenderNumber || undefined,
      Comments: header.userObservations || undefined,
      DocumentLines: validLines.map((it) => ({
        ItemCode: String(it.itemCode || '').trim(),
        Quantity: Number(it.quantity || 0),
        UnitPrice: Number(it.negotiatedPrice || it.unitPrice || 0),
      })),
    };

    try {
      try {
        window.localStorage.setItem('sapOrderPayload:last', JSON.stringify({
          createdAt: new Date().toISOString(),
          payload: sapPayload,
        }, null, 2));
      } catch {}
      const res = await axios.post(`${apiBase}/Orders`, sapPayload, {
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        withCredentials: true,
      });
      const docEntry = res.data?.DocEntry;
      if (docEntry != null) {
        try {
          window.localStorage.setItem(`sapOrderPayload:${docEntry}`, JSON.stringify({
            createdAt: new Date().toISOString(),
            docEntry,
            payload: sapPayload,
            response: res.data,
          }, null, 2));
        } catch {}
      }
      alert(`Pedido criado no SAP (POST ${apiBase}/Orders). DocEntry: ${docEntry ?? '—'}`);

      // Limpa campos do cabeçalho e itens e redireciona para consulta do SAP
      setHeader(initialHeader);
      setItems([]);
      navigate('/sales-orders');
    } catch (e) {
      const status = e?.response?.status;
      const details = e?.response?.data
        ? JSON.stringify(e.response.data, null, 2)
        : (e?.message || '');
      alert(`Falha ao criar pedido no SAP (POST ${apiBase}/Orders): ${status || ''}\n${details}`);
    }
  };

  const loadPriceLists = async () => {
    try {
      const res = await axios.get(`${apiBase}/PriceLists?$top=200`, { headers: { Accept: '*/*' }, withCredentials: true });
      return res.data?.value || [];
    } catch {
      return [];
    }
  };

  const [priceLists, setPriceLists] = useState([]);
  React.useEffect(() => {
    if (isViewMode) return;
    loadPriceLists().then(setPriceLists);
  }, [isViewMode]);

  // Define valor padrão de lista de preços após carregar PriceLists
  React.useEffect(() => {
    if (isViewMode) return;
    if (!header.priceListCode && priceLists.length > 0) {
      const desired = process.env.REACT_APP_DEFAULT_PRICE_LIST_CODE || priceLists[0]?.PriceListNo || priceLists[0]?.Name || '';
      if (desired) setHeaderField('priceListCode', desired);
    }
  }, [priceLists, isViewMode]);

  React.useEffect(() => {
    if (!isViewMode) return;
    const load = async () => {
      setViewLoading(true);
      setViewError('');
      try {
        const toDateInputValue = (value) => {
          if (!value) return '';
          if (value instanceof Date && !Number.isNaN(value.getTime())) {
            return value.toISOString().slice(0, 10);
          }
          const s = String(value).trim();
          if (!s) return '';

          const msMatch = s.match(/\/Date\((\d+)\)\//);
          if (msMatch) {
            const ms = Number(msMatch[1]);
            if (!Number.isNaN(ms)) return new Date(ms).toISOString().slice(0, 10);
          }

          const ymdCompact = s.match(/^(\d{4})(\d{2})(\d{2})$/);
          if (ymdCompact) {
            const [, yyyy, mm, dd] = ymdCompact;
            return `${yyyy}-${mm}-${dd}`;
          }

          if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
          if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return s.slice(0, 10);
          if (/^\d{4}-\d{2}-\d{2}\s+/.test(s)) return s.slice(0, 10);
          if (/^\d{4}\/\d{2}\/\d{2}/.test(s)) return s.replaceAll('/', '-').slice(0, 10);

          const br = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
          if (br) {
            const [, dd, mm, yyyy] = br;
            return `${yyyy}-${mm}-${dd}`;
          }

          return '';
        };

        const url = `${apiBase}/Orders(${docEntry})`;
        const res = await axios.get(url, { headers: { Accept: '*/*' }, withCredentials: true });
        const o = res.data || {};

        setViewMeta({
          docEntry: String(o.DocEntry ?? docEntry ?? ''),
          docNum: String(o.DocNum ?? ''),
        });

        setHeader((h) => ({
          ...h,
          cardCode: o.CardCode || '',
          cardName: o.CardName || '',
          controlNumber: o.NumAtCard || '',
          postingDate: toDateInputValue(o.DocDate),
          dueDate: toDateInputValue(o.DocDueDate),
          docDate: toDateInputValue(o.TaxDate || o.DocDate),
          userObservations: o.Comments || '',
          statusText: String(o.DocumentStatus || ''),
        }));

        const lines = Array.isArray(o.DocumentLines) ? o.DocumentLines : [];
        setItems(lines.map((ln, idx) => {
          const qty = Number(ln.Quantity || 0);
          const unitPrice = Number(ln.UnitPrice || 0);
          const lineTotal = ln.LineTotal != null ? Number(ln.LineTotal || 0) : qty * unitPrice;
          return {
            lineNo: Number(ln.LineNum ?? idx) + 1,
            itemCode: ln.ItemCode || '',
            itemName: ln.ItemDescription || '',
            freeText: ln.FreeText || '',
            details: '',
            manufacturer: '',
            quantity: qty,
            unitPrice,
            negotiatedPrice: unitPrice,
            lineTotal,
          };
        }));
      } catch (e) {
        const status = e?.response?.status || '';
        const details = e?.response?.data ? JSON.stringify(e.response.data, null, 2) : (e?.message || '');
        setViewError(`Falha ao carregar pedido: ${status}\n${details}`);
      } finally {
        setViewLoading(false);
      }
    };
    load();
  }, [apiBase, docEntry, isViewMode]);

  // Removido carregamento de pedidos na aba antiga; listagem foi movida para página dedicada

  

  // Estados e listagem de pedidos removidos deste componente

  return (
    <div className="max-w-[1600px] mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">{isViewMode ? 'Pedido de Vendas (Visualização)' : 'Pedido de Vendas'}</h1>
          {isViewMode && (viewMeta.docEntry || viewMeta.docNum) && (
            <div className="text-sm text-gray-600">
              {viewMeta.docNum ? `DocNum ${viewMeta.docNum}` : ''}{viewMeta.docNum && viewMeta.docEntry ? ' • ' : ''}{viewMeta.docEntry ? `DocEntry ${viewMeta.docEntry}` : ''}
            </div>
          )}
        </div>
        <button
          className="px-3 py-2 border rounded"
          onClick={() => navigate('/sales-orders')}
        >
          Voltar para lista
        </button>
      </div>

      {isViewMode && viewLoading && (
        <div className="mb-4">Carregando pedido...</div>
      )}
      {isViewMode && viewError && (
        <div className="mb-4 text-red-600 whitespace-pre-wrap">{viewError}</div>
      )}

      {/* Container 1: Cabeçalho com abas */}
      <div className="bg-white border rounded mb-6">
        <div className="flex border-b">
          {[
            { key: 'cliente', label: 'Dados do Cliente' },
            { key: 'usuario', label: 'Campos do Usuário' },
            { key: 'logistica', label: 'Disposição Logística' },
            { key: 'contabilidade', label: 'Contabilidade / Forma de Pagamento' },
          ].map((t) => (
            <button key={t.key} onClick={() => setActiveHeaderTab(t.key)} className={`px-4 py-2 ${activeHeaderTab === t.key ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}>{t.label}</button>
          ))}
        </div>

        <div className="p-4">
          {activeHeaderTab === 'cliente' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium">Código do cliente</label>
                <input className="w-full border rounded px-3 py-2" value={header.cardCode} onChange={(e) => setHeaderField('cardCode', e.target.value)} disabled={isViewMode} />
              </div>
              <div className="flex items-end gap-2 lg:col-span-2">
                <div className="flex-1">
                  <label className="text-sm font-medium">Nome do cliente/Orgão Licitante</label>
                  <input className="w-full border rounded px-3 py-2" value={header.cardName} onChange={(e) => setHeaderField('cardName', e.target.value)} disabled={isViewMode} />
                </div>
                <button className="px-3 py-2 bg-blue-600 text-white rounded disabled:opacity-50" disabled={isViewMode} onClick={() => setCustomerModal(true)}>Buscar clientes</button>
              </div>
              <div>
                <label className="text-sm font-medium">Lista de preços</label>
                <select className="w-full border rounded px-3 py-2" value={header.priceListCode} onChange={(e) => setHeaderField('priceListCode', e.target.value)} disabled={isViewMode}>
                  <option value="">— selecione —</option>
                  {priceLists.map((pl) => (
                    <option key={pl.PriceListNo ?? pl.Name} value={pl.PriceListNo ?? pl.Name}>{pl.PriceListName ?? pl.Name ?? pl.PriceListNo}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Vendedor</label>
                <input className="w-full border rounded px-3 py-2" value={header.seller || ''} onChange={(e) => setHeaderField('seller', e.target.value)} placeholder="Nome do vendedor" disabled={isViewMode} />
              </div>
              <div>
                <label className="text-sm font-medium">Prioridade</label>
                <select className="w-full border rounded px-3 py-2" value={header.priority || 'Normal'} onChange={(e) => setHeaderField('priority', e.target.value)} disabled={isViewMode}>
                  <option value="Baixa">Baixa</option>
                  <option value="Normal">Normal</option>
                  <option value="Alta">Alta</option>
                  <option value="Urgente">Urgente</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Condição de Pagamento</label>
                <select className="w-full border rounded px-3 py-2" value={header.paymentCondition || 'À vista'} onChange={(e) => setHeaderField('paymentCondition', e.target.value)} disabled={isViewMode}>
                  <option value="À vista">À vista</option>
                  <option value="30 dias">30 dias</option>
                  <option value="60 dias">60 dias</option>
                  <option value="90 dias">90 dias</option>
                  <option value="Parcelado">Parcelado</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Número de Controle</label>
                <input className="w-full border rounded px-3 py-2" value={header.controlNumber} onChange={(e) => setHeaderField('controlNumber', e.target.value)} disabled={isViewMode} />
              </div>
              <div>
                <label className="text-sm font-medium">Data de Lançamento</label>
                <input type="date" className="w-full border rounded px-3 py-2" value={header.postingDate} onChange={(e) => setHeaderField('postingDate', e.target.value)} disabled={isViewMode} />
              </div>
              <div>
                <label className="text-sm font-medium">Data de Entrega</label>
                <input type="date" className="w-full border rounded px-3 py-2" value={header.dueDate} onChange={(e) => setHeaderField('dueDate', e.target.value)} disabled={isViewMode} />
              </div>
              <div>
                <label className="text-sm font-medium">Data do Documento</label>
                <input type="date" className="w-full border rounded px-3 py-2" value={header.docDate} onChange={(e) => setHeaderField('docDate', e.target.value)} disabled={isViewMode} />
              </div>
              <div>
                <label className="text-sm font-medium">Status do pedido</label>
                <input className="w-full border rounded px-3 py-2" value={header.statusText} onChange={(e) => setHeaderField('statusText', e.target.value)} disabled={isViewMode} />
              </div>
              <div className="md:col-span-2 lg:col-span-4">
                <label className="text-sm font-medium">Número do Pregão/Edital</label>
                <input className="w-full border rounded px-3 py-2" value={header.tenderNumber} onChange={(e) => setHeaderField('tenderNumber', e.target.value)} disabled={isViewMode} />
              </div>
            </div>
          )}

          {activeHeaderTab === 'usuario' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Aprovação do Gerente</label>
                <select className="w-full border rounded px-3 py-2" value={header.managerApproval} onChange={(e) => setHeaderField('managerApproval', e.target.value)} disabled={isViewMode}>
                  <option value="">—</option>
                  <option value="Sim">Sim</option>
                  <option value="Não">Não</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Obj_Integrado</label>
                <select className="w-full border rounded px-3 py-2" value={header.objIntegrated} onChange={(e) => setHeaderField('objIntegrated', e.target.value)} disabled={isViewMode}>
                  <option value="">—</option>
                  <option value="Sim">Sim</option>
                  <option value="Não">Não</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium">Observações Usuário</label>
                <textarea className="w-full border rounded px-3 py-2" rows={3} value={header.userObservations} onChange={(e) => setHeaderField('userObservations', e.target.value)} disabled={isViewMode} />
              </div>
              <div>
                <label className="text-sm font-medium">Prioridade</label>
                <select className="w-full border rounded px-3 py-2" value={header.priority} onChange={(e) => setHeaderField('priority', e.target.value)} disabled={isViewMode}>
                  <option value="">—</option>
                  <option value="Baixa">Baixa</option>
                  <option value="Média">Média</option>
                  <option value="Alta">Alta</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Vendedor</label>
                <select className="w-full border rounded px-3 py-2" value={header.salesperson} onChange={(e) => setHeaderField('salesperson', e.target.value)} disabled={isViewMode}>
                  <option value="">—</option>
                  <option value="101">101</option>
                  <option value="102">102</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Titular/Usuario</label>
                <select className="w-full border rounded px-3 py-2" value={header.ownerUser} onChange={(e) => setHeaderField('ownerUser', e.target.value)} disabled={isViewMode}>
                  <option value="">—</option>
                  <option value="user1">user1</option>
                  <option value="user2">user2</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Uso Principal</label>
                <select className="w-full border rounded px-3 py-2" value={header.mainUsage} onChange={(e) => setHeaderField('mainUsage', e.target.value)} disabled={isViewMode}>
                  <option value="">—</option>
                  <option value="Comercial">Comercial</option>
                  <option value="Hospitalar">Hospitalar</option>
                </select>
              </div>
            </div>
          )}

          {activeHeaderTab === 'logistica' && (
            <div className="text-gray-600">Campos a definir.</div>
          )}

          {activeHeaderTab === 'contabilidade' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Condição de Pagamento</label>
                <select className="w-full border rounded px-3 py-2" value={header.paymentTerm} onChange={(e) => setHeaderField('paymentTerm', e.target.value)} disabled={isViewMode}>
                  <option value="">—</option>
                  <option value="AVista">À vista</option>
                  <option value="30dias">30 dias</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Forma de pagamento</label>
                <select className="w-full border rounded px-3 py-2" value={header.paymentMethod} onChange={(e) => setHeaderField('paymentMethod', e.target.value)} disabled={isViewMode}>
                  <option value="">—</option>
                  <option value="Boleto">Boleto</option>
                  <option value="Transferencia">Transferência</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Container 2: Itens */}
      <div className="bg-white border rounded mb-6">
        <div className="flex border-b">
          <button onClick={() => setActiveItemsTab('itens')} className={`px-4 py-2 ${activeItemsTab === 'itens' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}>Itens do pedido</button>
        </div>
        {activeItemsTab === 'itens' && (
          <div className="p-4">
            <div className="flex gap-2 mb-3">
              {!isViewMode && <button className="px-3 py-2 bg-green-600 text-white rounded" onClick={addItem}>Adicionar Item</button>}
            </div>

            <div className="overflow-x-auto lg:overflow-visible border rounded">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-2 py-2 border-b">#</th>
                    <th className="text-left px-2 py-2 border-b">Código</th>
                    <th className="text-left px-2 py-2 border-b">Descrição</th>
                    <th className="text-left px-2 py-2 border-b">Texto Livre</th>
                    <th className="text-left px-2 py-2 border-b">Detalhes</th>
                    <th className="text-left px-2 py-2 border-b">Fabricante</th>
                    <th className="px-2 py-2 border-b">Qtd</th>
                    <th className="px-2 py-2 border-b">Preço</th>
                    <th className="px-2 py-2 border-b">Negociado</th>
                    <th className="px-2 py-2 border-b">Total</th>
                    <th className="px-2 py-2 border-b">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, idx) => (
                    <tr key={it.lineNo} className="odd:bg-white even:bg-gray-50">
                      <td className="px-2 py-2 border-b">{it.lineNo}</td>
                      <td className="px-2 py-2 border-b">
                        <div className="flex gap-2 items-center">
                          <input className="border rounded px-2 py-1 w-28" value={it.itemCode} onChange={(e) => updateItem(idx, { itemCode: e.target.value })} disabled={isViewMode} />
                          <button className="px-2 py-1 bg-blue-600 text-white rounded disabled:opacity-50" disabled={isViewMode} onClick={() => setItemModal(true)}>Buscar</button>
                        </div>
                      </td>
                      <td className="px-2 py-2 border-b">
                        <input className="border rounded px-2 py-1 w-48" value={it.itemName} onChange={(e) => updateItem(idx, { itemName: e.target.value })} disabled={isViewMode} />
                      </td>
                      <td className="px-2 py-2 border-b">
                        <input className="border rounded px-2 py-1 w-40" value={it.freeText} onChange={(e) => updateItem(idx, { freeText: e.target.value })} disabled={isViewMode} />
                      </td>
                      <td className="px-2 py-2 border-b">
                        <input className="border rounded px-2 py-1 w-40" value={it.details} onChange={(e) => updateItem(idx, { details: e.target.value })} disabled={isViewMode} />
                      </td>
                      <td className="px-2 py-2 border-b">
                        <div className="flex gap-2 items-center">
                          <input className="border rounded px-2 py-1 w-36" value={it.manufacturer} onChange={(e) => updateItem(idx, { manufacturer: e.target.value })} disabled={isViewMode} />
                          <button className="px-2 py-1 bg-indigo-600 text-white rounded disabled:opacity-50" disabled={isViewMode} onClick={() => setManufacturerModal(true)}>Buscar</button>
                        </div>
                      </td>
                      <td className="px-2 py-2 border-b">
                        <input type="number" className="border rounded px-2 py-1 w-20" value={it.quantity} onChange={(e) => updateItem(idx, { quantity: e.target.value })} disabled={isViewMode} />
                      </td>
                      <td className="px-2 py-2 border-b">
                        <input type="number" className="border rounded px-2 py-1 w-24" value={it.unitPrice} onChange={(e) => updateItem(idx, { unitPrice: e.target.value })} disabled={isViewMode} />
                      </td>
                      <td className="px-2 py-2 border-b">
                        <input type="number" className="border rounded px-2 py-1 w-24" value={it.negotiatedPrice} onChange={(e) => updateItem(idx, { negotiatedPrice: e.target.value })} disabled={isViewMode} />
                      </td>
                      <td className="px-2 py-2 border-b">{Number(it.lineTotal || 0).toFixed(2)}</td>
                      <td className="px-2 py-2 border-b">
                        {!isViewMode && (
                          <div className="flex gap-2">
                            <button className="px-2 py-1 bg-yellow-600 text-white rounded" onClick={() => updateItem(idx, {})}>Editar</button>
                            <button className="px-2 py-1 bg-red-600 text-white rounded" onClick={() => deleteItem(idx)}>Excluir</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr><td colSpan={11} className="px-3 py-4 text-center text-gray-500">Nenhum item lançado</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-4 mt-4">
              <div className="text-lg font-semibold">Total: R$ {Number(total).toFixed(2)}</div>
              {!isViewMode && <button className="px-4 py-2 bg-blue-700 text-white rounded" onClick={handleSave}>Salvar Pedido</button>}
            </div>
          </div>
        )}
        {/* Aba de pedidos removida; listagem disponível em /orders */}
      </div>

      {/* Modais */}
      <CustomerLookupModal
        open={customerModal}
        onClose={() => setCustomerModal(false)}
        onSelect={(c) => {
          setCustomerModal(false);
          setHeaderField('cardCode', c.code);
          setHeaderField('cardName', c.name);
        }}
      />

      <ItemLookupModal
        open={itemModal}
        onClose={() => setItemModal(false)}
        onSelect={(it) => {
          setItemModal(false);
          // Apply to last item being edited or create new
          if (items.length === 0) addItem();
          const idx = items.length - 1;
          updateItem(idx, { itemCode: it.code, itemName: it.name, manufacturer: it.manufacturer || '' });
        }}
      />

      <ManufacturerLookupModal
        open={manufacturerModal}
        onClose={() => setManufacturerModal(false)}
        onSelect={(m) => {
          setManufacturerModal(false);
          if (items.length === 0) addItem();
          const idx = items.length - 1;
          updateItem(idx, { manufacturer: m.name });
        }}
      />

      {/* Modal de visualização de pedido removido; uso do OrderView dedicado */}
    </div>
  );
}
