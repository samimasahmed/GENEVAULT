const Sidebar = ({ setView, onDeleteFamily }) => {
  return (
    <aside className="w-56 bg-white border-r flex flex-col justify-between">

      {/* Top section */}
      <div className="p-4 space-y-2">
        <button
          onClick={() => setView("tree")}
          className="w-full text-left px-3 py-2 rounded hover:bg-gray-100"
        >
          🌳 Family Tree
        </button>

        <button
          onClick={() => setView("ai")}
          className="w-full text-left px-3 py-2 rounded hover:bg-gray-100"
        >
          🤖 AI Prediction
        </button>
      </div>

      {/* Bottom section */}
      <div className="p-4 border-t">
        <button
          onClick={() => {
            const confirm = window.confirm(
              "Are you sure you want to delete this family?"
            );
            if (confirm) onDeleteFamily();
          }}
          className="w-full text-left px-3 py-2 rounded text-red-600 hover:bg-red-50"
        >
          🗑 Delete Family
        </button>
      </div>

    </aside>
  );
};

export default Sidebar;
