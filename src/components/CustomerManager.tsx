import { useState } from "react";
import { useQuery, useMutation, gql } from "@apollo/client";

const GET_CUSTOMERS = gql`
  query GetCustomers($after: String, $where: CustomerFilterInput) {
    customers(first: 15, after: $after, where: $where, order: [{ customerID: ASC }]) {
      nodes {
        customerID
        personID
        storeID
        territoryID
        accountNumber
        modifiedDate
      }
      pageInfo { hasNextPage endCursor }
      totalCount
    }
  }
`;

const UPDATE_CUSTOMER = gql`
  mutation UpdateCustomer($id: Int!, $personId: Int, $storeId: Int, $territoryId: Int) {
    updateCustomer(id: $id, personId: $personId, storeId: $storeId, territoryId: $territoryId) {
      customerID personID storeID territoryID modifiedDate
    }
  }
`;

const DELETE_CUSTOMER = gql`
  mutation DeleteCustomer($id: Int!) {
    deleteCustomer(id: $id)
  }
`;

interface EditState {
  customerID: number;
  personID: string;
  storeID: string;
  territoryID: string;
}

export default function CustomerManager() {
  const [cursor, setCursor] = useState<string | null>(null);
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([null]);
  const [currentPage, setCurrentPage] = useState(0);
  const [editing, setEditing] = useState<EditState | null>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [searchId, setSearchId] = useState("");

  const whereFilter = searchId ? { customerID: { eq: parseInt(searchId) || 0 } } : undefined;

  const { loading, error, data, refetch } = useQuery(GET_CUSTOMERS, {
    variables: { after: cursor, where: whereFilter },
  });

  const [updateCustomer, { loading: updating }] = useMutation(UPDATE_CUSTOMER);
  const [deleteCustomer, { loading: deleting }] = useMutation(DELETE_CUSTOMER);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleEdit = (c: any) => {
    setEditing({
      customerID: c.customerID,
      personID: c.personID?.toString() ?? "",
      storeID: c.storeID?.toString() ?? "",
      territoryID: c.territoryID?.toString() ?? "",
    });
  };

  const handleSave = async () => {
    if (!editing) return;
    try {
      await updateCustomer({
        variables: {
          id: editing.customerID,
          personId: editing.personID ? parseInt(editing.personID) : null,
          storeId: editing.storeID ? parseInt(editing.storeID) : null,
          territoryId: editing.territoryID ? parseInt(editing.territoryID) : null,
        },
      });
      setEditing(null);
      refetch();
      showSuccess(`Cliente #${editing.customerID} actualizado.`);
    } catch (e: any) { alert("Error: " + e.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(`¿Eliminar cliente #${id}?`)) return;
    try {
      await deleteCustomer({ variables: { id } });
      refetch();
      showSuccess(`Cliente #${id} eliminado.`);
    } catch (e: any) { alert("Error: " + e.message); }
  };

  const nextPage = () => {
    if (data?.customers.pageInfo.hasNextPage) {
      const nc = data.customers.pageInfo.endCursor;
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
        <h1>👥 Clientes</h1>
        <p>{data ? `${data.customers.totalCount.toLocaleString()} registros encontrados` : "Cargando..."}</p>
      </div>

      <div className="glass-panel">
        <div className="search-bar">
          <input className="search-input" type="number" placeholder="Buscar por ID de cliente..."
            value={searchId} onChange={(e) => setSearchId(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()} />
          <button className="btn" onClick={handleSearch}>🔍 Buscar</button>
          {searchId && <button className="btn btn-secondary" onClick={clearSearch}>✕ Limpiar</button>}
        </div>

        {successMsg && <div className="success-toast">✅ {successMsg}</div>}

        {loading ? <div className="loading">Cargando...</div> : error ? (
          <p style={{ color: "var(--danger)" }}>Error: {error.message}</p>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    {["ID", "Person ID", "Store ID", "Territory ID", "Cuenta", "Modificado", "Acciones"].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.customers.nodes.map((c: any) => (
                    <tr key={c.customerID}>
                      <td style={{ fontWeight: "bold" }}>{c.customerID}</td>
                      {editing?.customerID === c.customerID ? (
                        <>
                          <td><input className="edit-input" type="number" value={editing!.personID} onChange={(e) => setEditing({ ...editing!, personID: e.target.value })} /></td>
                          <td><input className="edit-input" type="number" value={editing!.storeID} onChange={(e) => setEditing({ ...editing!, storeID: e.target.value })} /></td>
                          <td><input className="edit-input" type="number" value={editing!.territoryID} onChange={(e) => setEditing({ ...editing!, territoryID: e.target.value })} /></td>
                        </>
                      ) : (
                        <>
                          <td>{c.personID ?? "—"}</td>
                          <td>{c.storeID ?? "—"}</td>
                          <td>{c.territoryID ?? "—"}</td>
                        </>
                      )}
                      <td style={{ color: "var(--text-secondary)", fontSize: "0.8rem" }}>{c.accountNumber}</td>
                      <td style={{ color: "var(--text-secondary)", fontSize: "0.8rem" }}>{new Date(c.modifiedDate).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: "flex", gap: "5px" }}>
                          {editing?.customerID === c.customerID ? (
                            <>
                              <button className="btn btn-sm btn-success" onClick={handleSave} disabled={updating}>{updating ? "..." : "Guardar"}</button>
                              <button className="btn btn-sm btn-secondary" onClick={() => setEditing(null)}>Cancelar</button>
                            </>
                          ) : (
                            <>
                              <button className="btn btn-sm" onClick={() => handleEdit(c)}>Editar</button>
                              <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.customerID)} disabled={deleting}>Borrar</button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button className="btn" onClick={prevPage} disabled={currentPage === 0}>← Anterior</button>
              <span className="pagination-info">Página {currentPage + 1}</span>
              <button className="btn" onClick={nextPage} disabled={!data.customers.pageInfo.hasNextPage}>Siguiente →</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
