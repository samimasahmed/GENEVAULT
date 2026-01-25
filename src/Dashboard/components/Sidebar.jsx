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
    { id: "tree", icon: "🌳", label: "Family Tree" },
    { id: "relations", icon: "🔗", label: "Relations" },
    { id: "ai", icon: "🤖", label: "AI Predictions" },
  ];

  return (
    <div className="w-56 bg-white border-r flex flex-col shadow-sm">
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              view === item.id
                ? "bg-blue-600 text-white font-medium shadow-md"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t">
        <button
          onClick={handleDeleteFamily}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition text-sm font-medium"
        >
          <span>🗑️</span>
          <span>Delete Family</span>
        </button>
      </div>
    </div>
  );
}
