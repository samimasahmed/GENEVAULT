import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./components/Sidebar";
import FamilyTree from "./components/FamilyTree";
import PeoplePanel from "./components/PeoplePanel";
import RelationsPanel from "./components/RelationsPanel";
import AIPanel from "./components/AIPanel";
import UserMenu from "./components/UserMenu";

const FamilyWorkspace = ({ family, goBack, onLogout }) => {
  const [view, setView] = useState("people");

  return (
    <div className="theme-transition" style={{ minHeight: "100vh", background: "var(--bg-secondary)" }}>
      {/* Navbar */}
      <div
        className="glass theme-transition"
        style={{
          height: "60px",
          borderBottom: "1px solid var(--border-primary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 1.5rem",
          position: "sticky",
          top: 0,
          zIndex: 40,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            onClick={goBack}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.5rem 0.75rem",
              borderRadius: "10px",
              border: "none",
              background: "var(--bg-tertiary)",
              color: "var(--text-secondary)",
              fontSize: "0.85rem",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            <span>←</span> <span>Back</span>
          </button>
          <div style={{ width: "1px", height: "24px", background: "var(--border-primary)" }} />
          <h1 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
            {family.name}
          </h1>
          <span
            style={{
              fontSize: "0.75rem",
              fontWeight: 600,
              background: "var(--bg-tertiary)",
              color: "var(--text-secondary)",
              padding: "0.25rem 0.75rem",
              borderRadius: "999px",
            }}
          >
            {family.members?.length || 0} members
          </span>
        </div>
        <UserMenu onLogout={onLogout} />
      </div>

      <div style={{ display: "flex", height: "calc(100vh - 60px)" }}>
        <Sidebar view={view} setView={setView} familyId={family.id} />

        <main style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              style={{
                position: "absolute",
                inset: 0,
                padding: "2rem",
                overflow: "auto"
              }}
            >
              {view === "people" && <PeoplePanel familyId={family.id} />}
              {view === "tree" && <FamilyTree familyId={family.id} />}
              {view === "relations" && <RelationsPanel familyId={family.id} />}
              {view === "ai" && <AIPanel familyId={family.id} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default FamilyWorkspace;
