import { useState } from "react";
import { useQuery, gql } from "@apollo/client";

const GET_PRODUCTS = gql`
  query GetProducts($after: String, $where: ProductFilterInput) {
    products(first: 15, after: $after, where: $where, order: [{ productID: ASC }]) {
      nodes {
        productID
        name
        productNumber
        color
        listPrice
        standardCost
        size
        weight
        category { name }
      }
      pageInfo { hasNextPage endCursor }
      totalCount
    }
  }
`;

export default function ProductManager() {
  const [cursor, setCursor] = useState<string | null>(null);
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([null]);
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");

  const whereFilter = searchTerm
    ? { name: { contains: searchTerm } }
    : undefined;

  const { loading, error, data, refetch } = useQuery(GET_PRODUCTS, {
    variables: { after: cursor, where: whereFilter },
  });

  const nextPage = () => {
    if (data?.products.pageInfo.hasNextPage) {
      const nc = data.products.pageInfo.endCursor;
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
    setSearchTerm("");
    setCursor(null);
    setCursorHistory([null]);
    setCurrentPage(0);
    refetch({ after: null, where: undefined });
  };

  return (
    <>
      <div className="page-header">
        <h1>📦 Productos</h1>
        <p>{data ? `${data.products.totalCount.toLocaleString()} productos encontrados` : "Cargando..."}</p>
      </div>

      <div className="glass-panel">
        <div className="search-bar">
          <input className="search-input" type="text" placeholder="Buscar por nombre de producto..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()} />
          <button className="btn" onClick={handleSearch}>🔍 Buscar</button>
          {searchTerm && <button className="btn btn-secondary" onClick={clearSearch}>✕ Limpiar</button>}
        </div>

        {loading ? <div className="loading">Cargando...</div> : error ? (
          <p style={{ color: "var(--danger)" }}>Error: {error.message}</p>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    {["ID", "Nombre", "Número", "Color", "Categoría", "Precio", "Costo", "Tamaño", "Peso"].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.products.nodes.map((p: any) => (
                    <tr key={p.productID}>
                      <td style={{ fontWeight: "bold" }}>{p.productID}</td>
                      <td>{p.name}</td>
                      <td style={{ color: "var(--text-secondary)", fontSize: "0.8rem" }}>{p.productNumber}</td>
                      <td>
                        {p.color ? (
                          <span style={{
                            padding: "3px 10px",
                            borderRadius: "12px",
                            background: "rgba(255,255,255,0.08)",
                            fontSize: "0.78rem"
                          }}>{p.color}</span>
                        ) : "—"}
                      </td>
                      <td>
                        {p.category ? (
                          <span style={{
                            color: "var(--accent)",
                            fontSize: "0.82rem",
                            fontWeight: "600"
                          }}>{p.category.name}</span>
                        ) : (
                          <span style={{ color: "var(--text-secondary)" }}>—</span>
                        )}
                      </td>
                      <td style={{ color: "var(--success)", fontWeight: "600" }}>${p.listPrice.toFixed(2)}</td>
                      <td style={{ color: "var(--text-secondary)" }}>${p.standardCost.toFixed(2)}</td>
                      <td>{p.size ?? "—"}</td>
                      <td>{p.weight ? `${p.weight} kg` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button className="btn" onClick={prevPage} disabled={currentPage === 0}>← Anterior</button>
              <span className="pagination-info">Página {currentPage + 1}</span>
              <button className="btn" onClick={nextPage} disabled={!data.products.pageInfo.hasNextPage}>Siguiente →</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
