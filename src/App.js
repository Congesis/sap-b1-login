import React from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Menu from "./pages/Menu";
import EntityList from "./pages/EntityList";
import PartnerSearch from "./pages/PartnerSearch";
import ItemSearch from "./pages/ItemSearch";
import SalesOrder from "./pages/SalesOrder";
import OrderView from "./pages/OrderView";
import OrdersList from "./pages/OrdersList";
import ReadValidation from "./pages/ReadValidation";
import EndpointReadValidation from "./pages/EndpointReadValidation";

function App() {
  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    navigate("/menu");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-xl font-semibold">SAP Business One • Console</h1>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Login onSuccess={handleLoginSuccess} />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/list/business-partner-groups" element={<EntityList title="Grupos de Parceiros" endpoint="BusinessPartnerGroups" query="$top=50" />} />
        <Route path="/list/orders" element={<EntityList title="Pedidos (Orders)" endpoint="Orders" query="$orderby=DocEntry desc&$top=50" />} />
        <Route path="/sales-orders" element={<OrdersList source="sap" />} />
        <Route path="/list/payment-terms-types" element={<EntityList title="Condições de Pagamento" endpoint="PaymentTermsTypes" query="$top=50" />} />
        <Route path="/list/price-lists" element={<EntityList title="Listas de Preço" endpoint="PriceLists" query="$top=50" />} />
        <Route path="/list/pick-lists" element={<EntityList title="Pick Lists" endpoint="PickLists" query="$top=50" />} />
        <Route path="/list/uom-groups" element={<EntityList title="Grupos de UoM" endpoint="UnitOfMeasurementGroups" query="$top=50" />} />
        <Route path="/list/uoms" element={<EntityList title="Unidades de Medida" endpoint="UnitOfMeasurements" query="$top=50" />} />
        <Route path="/validation/read-endpoints" element={<ReadValidation />} />
        <Route path="/validation/read-endpoints/:endpointKey" element={<EndpointReadValidation />} />
        <Route path="/search/business-partners" element={<PartnerSearch />} />
        <Route path="/search/items" element={<ItemSearch />} />
        <Route path="/sales-order" element={<SalesOrder />} />
        <Route path="/sales-order/view/:docEntry" element={<SalesOrder />} />
        <Route path="/sales-order/new" element={<SalesOrder />} />
        <Route path="/orders" element={<OrdersList source="local" />} />
        <Route path="/orders/:id" element={<OrderView />} />
      </Routes>
    </div>
  );
}

export default App;
