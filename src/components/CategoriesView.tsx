import { useQuery, gql } from "@apollo/client";

const GET_CATEGORIES = gql`
  query GetCategories {
    categories(first: 50) {
      nodes {
        productCategoryID
        name
        modifiedDate
        productSubcategories {
          productSubcategoryID
          name
        }
      }
      totalCount
    }
  }
`;

export default function CategoriesView() {
  const { loading, error, data } = useQuery(GET_CATEGORIES);

  if (loading) return <div className="loading">Cargando categorías...</div>;
  if (error) return <div className="glass-panel"><p style={{ color: "var(--danger)" }}>Error: {error.message}</p></div>;

  return (
    <>
      <div className="page-header">
        <h1>🏷️ Categorías</h1>
        <p>{data.categories.totalCount} categorías de producto</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
        {data.categories.nodes.map((cat: any) => (
          <div key={cat.productCategoryID} className="glass-panel" style={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h3 style={{ fontSize: "1.1rem" }}>{cat.name}</h3>
              <span style={{
                padding: "3px 10px",
                borderRadius: "12px",
                background: "var(--accent-glow)",
                color: "var(--accent)",
                fontSize: "0.75rem",
                fontWeight: "600"
              }}>
                {cat.productSubcategories.length} sub
              </span>
            </div>

            {cat.productSubcategories.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {cat.productSubcategories.map((sub: any) => (
                  <div key={sub.productSubcategoryID} style={{
                    padding: "8px 12px",
                    background: "rgba(255,255,255,0.04)",
                    borderRadius: "6px",
                    fontSize: "0.85rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}>
                    <span>{sub.name}</span>
                    <span style={{ color: "var(--text-secondary)", fontSize: "0.75rem" }}>#{sub.productSubcategoryID}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Sin subcategorías</p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
