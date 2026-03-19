import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const OrderView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/orders/${id}`);
        if (!response.ok) {
          throw new Error('Pedido não encontrado');
        }
        const data = await response.json();
        setOrder(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadOrder();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[1600px] mx-auto p-6">
        <div className="text-center">Carregando pedido...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-[1600px] mx-auto p-6">
        <div className="text-center text-red-600">
          <p>{error}</p>
          <button
            onClick={() => navigate('/sales-order')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Voltar aos Pedidos
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-[1600px] mx-auto p-6">
        <div className="text-center">Pedido não encontrado</div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto p-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              Pedido #{order.id}
            </h1>
            <button
              onClick={() => navigate('/sales-order')}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
            >
              Voltar aos Pedidos
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Informações do Cabeçalho */}
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Informações do Pedido</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Cliente</label>
                <p className="text-sm text-gray-900">{order.header?.cardCode} — {order.header?.cardName}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Vendedor</label>
                <p className="text-sm text-gray-900">{order.seller || 'Não informado'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Prioridade</label>
                <p className="text-sm text-gray-900">{order.priority || 'Normal'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Condição de Pagamento</label>
                <p className="text-sm text-gray-900">{order.paymentCondition || 'À vista'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <p className="text-sm text-gray-900">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    order.status === 'Aguardando Faturamento' ? 'bg-yellow-100 text-yellow-800' :
                    order.status === 'Faturado' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {order.status}
                  </span>
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Criado em</label>
                <p className="text-sm text-gray-900">{new Date(order.createdAt).toLocaleString('pt-BR')}</p>
              </div>
            </div>
          </div>

          {/* Itens do Pedido */}
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Itens do Pedido</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Item
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Descrição
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantidade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Preço Unit.
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {order.items?.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.itemCode}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {item.itemDescription}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.quantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        R$ {Number(item.unitPrice || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        R$ {Number(item.lineTotal || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Total do Pedido */}
          <div className="border-t border-gray-200 pt-4">
            <div className="flex justify-end">
              <div className="text-right">
                <p className="text-lg font-medium text-gray-900">
                  Total do Pedido: R$ {Number(order.total || 0).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderView;