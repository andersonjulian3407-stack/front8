interface SidebarProps {
  active: string;
  onNavigate: (page: string) => void;
}

const navItems = [
  { id: "dashboard", icon: "📊", label: "Dashboard" },
  { id: "customers", icon: "👥", label: "Clientes" },
  { id: "products", icon: "📦", label: "Productos" },
  { id: "orders", icon: "🧾", label: "Órdenes" },
  { id: "categories", icon: "🏷️", label: "Categorías" },
];

export default function Sidebar({ active, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>AdventureWorks</h2>
        <span>GraphQL Dashboard</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${active === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
