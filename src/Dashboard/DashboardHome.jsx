import { useState } from "react";
import { useAppStore } from "../store/appStore";
import FamilyWorkspace from "./FamilyWorkspace";
import UserMenu from "./components/UserMenu";
import AddFamilyModal from "./components/AddFamilyModal";
import EditFamilyModal from "./components/EditFamilyModal";

const DashboardHome = ({ goHome }) => {
  const { families, activeFamilyId, setActiveFamily, deleteFamily, clearData } =
    useAppStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingFamily, setEditingFamily] = useState(null);

  const activeFamily = families.find((f) => f.id === activeFamilyId);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      clearData();
      goHome();
    }
  };

  const handleDeleteFamily = (familyId) => {
    if (window.confirm("Delete this family and all its members?")) {
      deleteFamily(familyId);
    }
  };

  if (activeFamily) {
    return (
      <FamilyWorkspace
        family={activeFamily}
        goBack={() => setActiveFamily(null)}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <div className="h-14 bg-white border-b flex items-center justify-between px-6 shadow-sm">
        <h1 className="text-xl font-bold text-gray-800">GeneVault</h1>
        <UserMenu onLogout={handleLogout} />
      </div>

      {/* Main Content */}
      <main className="p-12">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">My Families</h2>
          <p className="text-gray-600 mt-1">
            Manage your family trees and health records
          </p>
        </div>

        <div className="flex flex-wrap gap-6">
          {/* Existing families */}
          {families.map((family) => (
            <div
              key={family.id}
              className="w-72 bg-white rounded-xl shadow hover:shadow-lg transition-shadow"
            >
              <div
                onClick={() => setActiveFamily(family.id)}
                className="p-6 cursor-pointer"
              >
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {family.name}
                </h3>
                <p className="text-sm text-gray-600">
                  {family.members?.length || 0} member
                  {family.members?.length !== 1 ? "s" : ""}
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  Created {new Date(family.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="border-t px-6 py-3 flex justify-between">
                <button
                  onClick={() => setEditingFamily(family)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteFamily(family.id)}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}

          {/* Add family card */}
          <button
            onClick={() => setShowAddModal(true)}
            className="w-72 h-48 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:text-gray-700 hover:border-gray-400 transition flex flex-col items-center justify-center text-lg"
          >
            <span className="text-4xl mb-2">+</span>
            <span>Add Family</span>
          </button>
        </div>
      </main>

      {/* Modals */}
      {showAddModal && (
        <AddFamilyModal onClose={() => setShowAddModal(false)} />
      )}

      {editingFamily && (
        <EditFamilyModal
          family={editingFamily}
          onClose={() => setEditingFamily(null)}
        />
      )}
    </div>
  );
};

export default DashboardHome;
