import { useState } from "react";
import AddFamilyModal from "./components/AddFamilyModal";
import FamilyWorkspace from "./FamilyWorkspace";
import UserMenu from "./components/UserMenu";

const DashboardHome = () => {
  const [families, setFamilies] = useState([]);
  const [activeFamily, setActiveFamily] = useState(null);
  const [showModal, setShowModal] = useState(false);

  if (activeFamily) {
    return (
      <FamilyWorkspace
        family={activeFamily}
        goBack={() => setActiveFamily(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <div className="h-14 bg-white border-b flex items-center justify-between px-6">
        <h1 className="text-lg font-semibold">SecureHealth</h1>
        <UserMenu onLogout={() => window.location.href = "/"} />
      </div>

      <main className="p-12">
        <div className="flex gap-4 flex-wrap">
          {families.map((family) => (
            <button
              key={family.id}
              onClick={() => setActiveFamily(family)}
              className="w-64 h-36 bg-white rounded-xl shadow hover:shadow-md flex items-center justify-center"
            >
              {family.name}
            </button>
          ))}

          <button
            onClick={() => setShowModal(true)}
            className="w-64 h-36 border-2 border-dashed rounded-xl text-gray-500"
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
