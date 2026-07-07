import { useState } from "react";
import { useQuery, gql } from "@apollo/client";

const GET_ORDERS = gql`
  query GetOrders($after: String, $where: SalesOrderHeaderFilterInput) {
    orders(first: 15, after: $after, where: $where, order: [{ orderDate: DESC }]) {
      nodes {
        salesOrderID
        salesOrderNumber
        orderDate
        dueDate
        shipDate
        status
        onlineOrderFlag
        customerID
        subTotal
        taxAmt
        freight
        totalDue
      }
      pageInfo { hasNextPage endCursor }
      totalCount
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

export default function OrdersView() {
  const [cursor, setCursor] = useState<string | null>(null);
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([null]);
  const [currentPage, setCurrentPage] = useState(0);
  const [searchId, setSearchId] = useState("");

  const whereFilter = searchId
    ? { salesOrderID: { eq: parseInt(searchId) || 0 } }
    : undefined;

  const { loading, error, data, refetch } = useQuery(GET_ORDERS, {
    variables: { after: cursor, where: whereFilter },
  });

  const nextPage = () => {
    if (data?.orders.pageInfo.hasNextPage) {
      const nc = data.orders.pageInfo.endCursor;
      setCursorHistory((p) => [...p, nc]);
      setCursor(nc);
      setCurrentPage((p) => p + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      const np = currentPage - 1;
      setCursor(cursorHistory[np]);
      setCurrentPage(np);
    }
  };

  const handleSearch = () => {
    setCursor(null);
    setCursorHistory([null]);
    setCurrentPage(0);
    refetch({ after: null, where: whereFilter });
  };

  const clearSearch = () => {
    setSearchId("");
    setCursor(null);
    setCursorHistory([null]);
    setCurrentPage(0);
    refetch({ after: null, where: undefined });
  };

  return (
    <>
      <div className="page-header">
        <h1>🧾 Órdenes de Venta</h1>
        <p>{data ? `${data.orders.totalCount.toLocaleString()} órdenes encontradas` : "Cargando..."}</p>
      </div>

      <div className="glass-panel">
        <div className="search-bar">
          <input className="search-input" type="number" placeholder="Buscar por ID de orden..."
            value={searchId} onChange={(e) => setSearchId(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()} />
          <button className="btn" onClick={handleSearch}>🔍 Buscar</button>
          {searchId && <button className="btn btn-secondary" onClick={clearSearch}>✕ Limpiar</button>}
        </div>

        {loading ? <div className="loading">Cargando...</div> : error ? (
          <p style={{ color: "var(--danger)" }}>Error: {error.message}</p>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    {["Orden", "Fecha", "Envío", "Estado", "Cliente", "Subtotal", "Impuesto", "Flete", "Total"].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.orders.nodes.map((o: any) => {
                    const st = statusMap[o.status] || { label: "Desconocido", color: "var(--text-secondary)" };
                    return (
                      <tr key={o.salesOrderID}>
                        <td>
                          <div style={{ fontWeight: "bold" }}>{o.salesOrderNumber}</div>
                          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>#{o.salesOrderID}</div>
                        </td>
                        <td style={{ fontSize: "0.82rem" }}>{new Date(o.orderDate).toLocaleDateString()}</td>
                        <td style={{ fontSize: "0.82rem" }}>{o.shipDate ? new Date(o.shipDate).toLocaleDateString() : "Pendiente"}</td>
                        <td>
                          <span style={{
                            padding: "3px 10px",
                            borderRadius: "12px",
                            background: `${st.color}20`,
                            color: st.color,
                            fontSize: "0.78rem",
                            fontWeight: "600"
                          }}>{st.label}</span>
                        </td>
                        <td>{o.customerID}</td>
                        <td style={{ color: "var(--text-secondary)" }}>${o.subTotal.toFixed(2)}</td>
                        <td style={{ color: "var(--text-secondary)" }}>${o.taxAmt.toFixed(2)}</td>
                        <td style={{ color: "var(--text-secondary)" }}>${o.freight.toFixed(2)}</td>
                        <td style={{ color: "var(--success)", fontWeight: "600" }}>${o.totalDue.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button className="btn" onClick={prevPage} disabled={currentPage === 0}>← Anterior</button>
              <span className="pagination-info">Página {currentPage + 1}</span>
              <button className="btn" onClick={nextPage} disabled={!data.orders.pageInfo.hasNextPage}>Siguiente →</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
