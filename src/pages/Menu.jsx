import React from 'react';
import { Link } from 'react-router-dom';

export default function Menu() {
  const items = [
    { path: '/list/business-partner-groups', label: 'Grupos de Parceiros' },
    { path: '/list/orders', label: 'Pedidos (Orders)' },
    { path: '/list/payment-terms-types', label: 'Condições de Pagamento' },
    { path: '/list/price-lists', label: 'Listas de Preço' },
    { path: '/list/pick-lists', label: 'Pick Lists' },
    { path: '/list/uom-groups', label: 'Grupos de UoM' },
    { path: '/list/uoms', label: 'Unidades de Medida' },
    { path: '/validation/read-endpoints', label: 'Validação de Novos Endpoints' },
    { path: '/search/business-partners', label: 'Busca de Parceiros de Negócios' },
    { path: '/search/items', label: 'Busca de Itens' },
    { path: '/sales-orders', label: 'Pedido de Vendas' },
  ];

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Menu de Consultas</h1>
      <p className="text-gray-700 mb-4">Selecione um menu para carregar a página com listagem em tabela e filtros.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((item) => (
          <Link key={item.path} to={item.path} className="border rounded p-4 hover:bg-gray-50">
            <div className="font-medium">{item.label}</div>
            <div className="text-xs text-gray-500">{item.path}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
