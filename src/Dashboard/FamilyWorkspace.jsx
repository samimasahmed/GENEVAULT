import { useState } from "react";
import Sidebar from "./components/Sidebar";
import FamilyTree from "./components/FamilyTree";
import PeoplePanel from "./components/PeoplePanel";
import RelationsPanel from "./components/RelationsPanel";
import AIPanel from "./components/AIPanel";
import UserMenu from "./components/UserMenu";

const FamilyWorkspace = ({ family, goBack, onLogout }) => {
  const [view, setView] = useState("people");

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navbar */}
      <div className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={goBack}
            className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition"
          >
            <span className="text-lg">←</span> <span>Back to Families</span>
          </button>
          <div className="h-8 w-px bg-gray-300"></div>
          <h1 className="text-xl font-bold text-gray-800">{family.name}</h1>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {family.members?.length || 0} members
          </span>
        </div>
        <UserMenu onLogout={onLogout} />
      </div>

      <div className="flex h-[calc(100vh-64px)]">
        <Sidebar view={view} setView={setView} familyId={family.id} />

        <main className="flex-1 p-8 overflow-auto">
          {view === "people" && <PeoplePanel familyId={family.id} />}
          {view === "tree" && <FamilyTree familyId={family.id} />}
          {view === "relations" && <RelationsPanel familyId={family.id} />}
          {view === "ai" && <AIPanel familyId={family.id} />}
        </main>
      </div>
    </div>
  );
};

export default FamilyWorkspace;
