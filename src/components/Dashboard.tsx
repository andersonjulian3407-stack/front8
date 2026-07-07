import { useQuery, gql } from "@apollo/client";

const GET_DASHBOARD_DATA = gql`
  query GetDashboardData {
    products { totalCount }
    customers { totalCount }
    orders { totalCount }
    categories { totalCount }
    
    recentOrders: orders(first: 5, order: [{ orderDate: DESC }]) {
      nodes {
        salesOrderID
        salesOrderNumber
        orderDate
        totalDue
        status
      }
    }

    recentProducts: products(first: 5, order: [{ productID: DESC }]) {
      nodes {
        productID
        name
        listPrice
      }
    }
  }
`;

const statusMap: Record<number, { label: string; color: string }> = {
  1: { label: "En proceso", color: "var(--warning)" },
  2: { label: "Aprobada", color: "var(--accent)" },
  3: { label: "Pendiente", color: "#f97316" },
  4: { label: "Rechazada", color: "var(--danger)" },
  5: { label: "Enviada", color: "var(--success)" },
  6: { label: "Cancelada", color: "var(--text-secondary)" },
};

export default function Dashboard() {
  const { loading, error, data } = useQuery(GET_DASHBOARD_DATA);

  if (loading) return <div className="loading">Cargando dashboard...</div>;
  if (error) return <div className="glass-panel"><p style={{ color: "var(--danger)" }}>Error: {error.message}</p></div>;

  const stats = [
    { icon: "👥", label: "Clientes", value: data.customers.totalCount.toLocaleString(), color: "var(--accent)" },
    { icon: "📦", label: "Productos", value: data.products.totalCount.toLocaleString(), color: "var(--success)" },
    { icon: "🧾", label: "Órdenes de Venta", value: data.orders.totalCount.toLocaleString(), color: "var(--warning)" },
    { icon: "🏷️", label: "Categorías", value: data.categories.totalCount.toLocaleString(), color: "#a855f7" },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Vista general y métricas principales</p>
      </div>

      <div className="stats-grid">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="content-grid" style={{ gridTemplateColumns: "2fr 1fr", marginTop: "24px" }}>
        
        <div className="glass-panel" style={{ display: "flex", flexDirection: "column" }}>
          <h3 style={{ marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span>📉</span> Últimas Órdenes de Venta
          </h3>
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.nodes.map((o: any) => {
                  const st = statusMap[o.status] || { label: "Desconocido", color: "var(--text-secondary)" };
                  return (
                    <tr key={o.salesOrderID}>
                      <td style={{ fontWeight: "600" }}>{o.salesOrderNumber}</td>
                      <td style={{ fontSize: "0.85rem" }}>{new Date(o.orderDate).toLocaleDateString()}</td>
                      <td>
                        <span style={{
                          padding: "3px 10px",
                          borderRadius: "12px",
                          background: `${st.color}20`,
                          color: st.color,
                          fontSize: "0.75rem",
                          fontWeight: "600"
                        }}>{st.label}</span>
                      </td>
                      <td style={{ color: "var(--success)", fontWeight: "600" }}>${o.totalDue.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel" style={{ display: "flex", flexDirection: "column" }}>
          <h3 style={{ marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span>⭐</span> Últimos Productos
          </h3>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "12px" }}>
            {data.recentProducts.nodes.map((p: any) => (
              <li key={p.productID} style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px",
                background: "rgba(255,255,255,0.03)",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.05)"
              }}>
                <div>
                  <div style={{ fontWeight: "600", fontSize: "0.9rem", marginBottom: "4px" }}>{p.name}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>ID: {p.productID}</div>
                </div>
                <div style={{ fontWeight: "bold", color: "var(--accent)" }}>
                  ${p.listPrice.toFixed(2)}
                </div>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </>
  );
}
