import { useState } from "react";
import Sidebar from "./components/Sidebar";
import FamilyTree from "./components/FamilyTree";
import AddFamilyModal from "./components/AddFamilyModal";
import UserMenu from "./components/UserMenu";

const FamilyWorkspace = ({
  family,
  goBack,
  onUpdateFamily,
  onDeleteFamily,
}) => {
  const [view, setView] = useState("tree");
  const [editing, setEditing] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top Navbar */}
      <div className="h-14 bg-white border-b flex items-center justify-between px-6">
        <button
          onClick={goBack}
          className="text-sm text-gray-600 hover:text-black"
        >
          ← Back
        </button>
        <button
          onClick={() => setEditing(true)}
          className="text-sm text-gray-600 hover:text-black"
        >
          Edit Family
        </button>

        <h1 className="text-lg font-semibold">{family.name}</h1>

        <UserMenu onLogout={() => (window.location.href = "/")} />
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-56px)]">
        <Sidebar
          setView={setView}
          onDeleteFamily={() => onDeleteFamily(family.id)}
        />

        <main className="flex-1 p-8 overflow-auto">
          {view === "tree" && <FamilyTree family={family} />}
          {view === "ai" && (
            <div className="text-gray-500">AI Prediction (coming soon)</div>
          )}
        </main>
      </div>

      {/* Edit Family Modal */}
      {editing && (
        <AddFamilyModal
          initialData={family}
          onClose={() => setEditing(false)}
          onSave={(updatedFamily) => {
            onUpdateFamily?.(updatedFamily); // safe call
            setEditing(false);
          }}
        />
      )}
    </div>
  );
};

export default FamilyWorkspace;
