import { useState } from "react";
import "./index.css";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import CustomerManager from "./components/CustomerManager";
import ProductManager from "./components/ProductManager";
import OrdersView from "./components/OrdersView";
import CategoriesView from "./components/CategoriesView";

function App() {
  const [page, setPage] = useState("dashboard");

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <Dashboard />;
      case "customers": return <CustomerManager />;
      case "products": return <ProductManager />;
      case "orders": return <OrdersView />;
      case "categories": return <CategoriesView />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar active={page} onNavigate={setPage} />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
