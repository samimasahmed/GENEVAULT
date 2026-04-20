import { useAppStore } from "../../store/appStore";

export default function Sidebar({ view, setView, familyId }) {
  const { deleteFamily } = useAppStore();

  const handleDeleteFamily = () => {
    if (window.confirm("Delete this entire family and all members?")) {
      deleteFamily(familyId);
    }
  };

  const navItems = [
    { id: "people", icon: "👥", label: "People" },
    { id: "tree", icon: "", label: "Family Tree" },
    { id: "relations", icon: "🔗", label: "Relations" },
    { id: "ai", icon: "", label: "AI Predictions" },
  ];

  return (
    <div
      className="theme-transition"
      style={{
        width: "220px",
        background: "var(--sidebar-bg)",
        borderRight: "1px solid var(--border-primary)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <nav style={{ flex: 1, padding: "1rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.75rem 1rem",
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              fontSize: "0.9rem",
              fontWeight: view === item.id ? 600 : 500,
              background: view === item.id ? "var(--sidebar-active-bg)" : "transparent",
              color: view === item.id ? "var(--sidebar-active-text)" : "var(--text-secondary)",
              transition: "all 0.2s",
            }}
            onMouseOver={(e) => {
              if (view !== item.id) e.target.style.background = "var(--sidebar-hover-bg)";
            }}
            onMouseOut={(e) => {
              if (view !== item.id) e.target.style.background = "transparent";
            }}
          >
            <span style={{ fontSize: "1.15rem" }}>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div style={{ padding: "1rem", borderTop: "1px solid var(--border-primary)" }}>
        <button
          onClick={handleDeleteFamily}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
            padding: "0.6rem",
            borderRadius: "10px",
            border: "none",
            cursor: "pointer",
            fontSize: "0.85rem",
            fontWeight: 600,
            background: "var(--danger-bg)",
            color: "var(--danger)",
            transition: "all 0.2s",
          }}
        >
          Delete Family
        </button>
      </div>
    </div>
  );
}
