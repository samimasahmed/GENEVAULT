import { useState } from "react";
import AddFamilyModal from "./components/AddFamilyModal";
import FamilyWorkspace from "./FamilyWorkspace";
import UserMenu from "./components/UserMenu";

const DashboardHome = () => {
  const [families, setFamilies] = useState([]);
  const [activeFamily, setActiveFamily] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const updateFamily = (updatedFamily) => {
    setFamilies((prev) =>
      prev.map((f) => (f.id === updatedFamily.id ? updatedFamily : f)),
    );
    setActiveFamily(updatedFamily);
  };

  const deleteFamily = (id) => {
    const confirm = window.confirm(
      "Are you sure you want to delete this family?",
    );
    if (!confirm) return;

    setFamilies((prev) => prev.filter((f) => f.id !== id));
    setActiveFamily(null);
  };

  if (activeFamily) {
    return (
      <FamilyWorkspace
        family={activeFamily}
        goBack={() => setActiveFamily(null)}
        onDeleteFamily={deleteFamily}
        onUpdateFamily={updateFamily}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <div className="h-14 bg-white border-b flex items-center justify-between px-6">
        <h1 className="text-lg font-semibold">SecureHealth</h1>
        <UserMenu onLogout={() => (window.location.href = "/")} />
      </div>

      <main className="p-12">
        <div className="flex gap-4 flex-wrap">
          {families.map((family) => (
            <button
              key={family.id}
              onClick={() => setActiveFamily(family)}
              className="w-64 h-36 bg-white rounded-xl shadow hover:shadow-md flex items-center justify-center text-lg font-medium"
            >
              {family.name}
            </button>
          ))}

          <button
            onClick={() => setShowModal(true)}
            className="w-64 h-36 border-2 border-dashed rounded-xl text-gray-500 hover:text-black"
          >
            + Add Family
          </button>
        </div>
      </main>

      {showModal && (
        <AddFamilyModal
          onClose={() => setShowModal(false)}
          onSave={(family) => {
            setFamilies([...families, { ...family, id: Date.now() }]);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export default DashboardHome;
