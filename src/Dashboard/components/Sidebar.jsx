const Sidebar = ({ setView }) => {
  return (
    <aside className="w-56 bg-white border-r p-4 space-y-3">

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

    </aside>
  );
};

export default Sidebar;
