import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../store/appStore";
import FamilyWorkspace from "./FamilyWorkspace";
import UserMenu from "./components/UserMenu";
import AddFamilyModal from "./components/AddFamilyModal";
import EditFamilyModal from "./components/EditFamilyModal";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 400, damping: 30 } }
};

const DashboardHome = ({ goHome }) => {
  const { families, activeFamilyId, setActiveFamily, deleteFamily, clearAuth, fetchFamilies, loading, error } = useAppStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingFamily, setEditingFamily] = useState(null);

  // Fetch families from API on mount
  useEffect(() => {
    fetchFamilies();
  }, [fetchFamilies]);

  const activeFamily = families.find((f) => f.id === activeFamilyId);

  const handleLogout = () => {
    if (window.confirm("Securely sign out of your vault?")) {
      clearAuth();
      goHome();
    }
  };

  const handleDeleteFamily = (familyId) => {
    if (window.confirm("Permanently delete this family and all its members?")) {
      deleteFamily(familyId);
    }
  };

  if (activeFamily) {
    // Note: User requested NOT to touch family tree functionality.
    // FamilyWorkspace manages the complex tree state.
    return (
      <FamilyWorkspace
        family={activeFamily}
        goBack={() => setActiveFamily(null)}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="theme-transition" style={{ minHeight: "100vh", position: "relative", overflow: "hidden" }}>
      {/* Background gradients */}
      <div style={{
        position: "absolute", top: "-10%", right: "10%", width: "40vw", height: "40vw",
        background: "var(--accent-secondary)", filter: "blur(180px)", opacity: 0.08, borderRadius: "50%", zIndex: 0, pointerEvents: "none"
      }} />

      <div style={{ position: "relative", zIndex: 10 }}>
        {/* Navbar */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="glass theme-transition"
          style={{
            height: "64px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 2rem",
            position: "sticky",
            top: 0,
            zIndex: 40,
            borderBottom: "1px solid var(--border-primary)",
            boxShadow: "var(--shadow-sm)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{ 
              width: "36px", height: "36px", borderRadius: "10px", 
              background: "var(--accent-gradient)", display: "flex", 
              alignItems: "center", justifyContent: "center", color: "white" 
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
            </div>
            <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--text-primary)", margin: 0, letterSpacing: "-0.02em" }}>
              GeneVault
            </h1>
          </div>
          <UserMenu onLogout={handleLogout} />
        </motion.div>

        {/* Main Content */}
        <main style={{ padding: "4rem 3rem", maxWidth: "1600px", margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} style={{ marginBottom: "3rem" }}>
            <h2 style={{ fontSize: "2.25rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.25rem", letterSpacing: "-0.03em" }}>
              My Protected Vaults
            </h2>
            <p style={{ color: "var(--text-tertiary)", margin: 0, fontSize: "1.1rem" }}>
              Manage your family trees, members, and health analysis.
            </p>
          </motion.div>

          {/* Loading State */}
          {loading && (
            <div style={{ textAlign: "center", padding: "3rem 0" }}>
              <div style={{
                width: "40px", height: "40px", border: "3px solid var(--border-primary)",
                borderTopColor: "var(--accent-primary)", borderRadius: "50%",
                animation: "spin 0.8s linear infinite", margin: "0 auto 1rem",
              }} />
              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>Loading your vaults...</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div style={{
              padding: "1rem 1.5rem", borderRadius: "12px", marginBottom: "2rem",
              background: "var(--danger-bg)", border: "1px solid var(--danger-border)",
              color: "var(--danger)", fontSize: "0.9rem", display: "flex",
              alignItems: "center", justifyContent: "space-between",
            }}>
              <span>{error}</span>
              <button
                onClick={fetchFamilies}
                style={{
                  background: "none", border: "1px solid var(--danger)",
                  color: "var(--danger)", padding: "0.3rem 0.75rem",
                  borderRadius: "8px", cursor: "pointer", fontWeight: 600,
                  fontSize: "0.8rem",
                }}
              >
                Retry
              </button>
            </div>
          )}

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}
          >
            {/* Existing families */}
            {families.map((family) => (
              <motion.div
                key={family.id}
                variants={itemVariants}
                whileHover={{ y: -6, scale: 1.02 }}
                className="card-layer theme-transition"
                style={{
                  width: "320px", display: "flex", flexDirection: "column",
                  padding: "0", cursor: "pointer", overflow: "hidden"
                }}
              >
                <div onClick={() => setActiveFamily(family.id)} style={{ padding: "2rem", flex: 1 }}>
                  <div style={{
                    width: "48px", height: "48px", borderRadius: "14px",
                    background: "var(--info-bg)", border: "1px solid var(--info-border)", color: "var(--accent-primary)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: "1.5rem"
                  }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                  </div>
                  <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.25rem", letterSpacing: "-0.02em" }}>
                    {family.name}
                  </h3>
                  <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", margin: "0 0 1rem 0" }}>
                    {family.members?.length || 0} relative{family.members?.length !== 1 ? "s" : ""} securely tracked.
                  </p>
                  <div style={{ display: "inline-block", padding: "0.3rem 0.75rem", borderRadius: "999px", background: "var(--bg-tertiary)", color: "var(--text-tertiary)", fontSize: "0.75rem", fontWeight: 600 }}>
                    Stored since {new Date(family.createdAt).toLocaleDateString()}
                  </div>
                </div>

                {/* Actions Footer */}
                <div style={{
                  borderTop: "1px solid var(--border-primary)", padding: "1rem 2rem",
                  display: "flex", justifyContent: "space-between", background: "var(--bg-secondary)"
                }}>
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditingFamily(family); }}
                    style={{ background: "none", border: "none", color: "var(--text-secondary)", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", transition: "color 0.2s" }}
                    onMouseEnter={(e) => e.target.style.color = "var(--accent-primary)"}
                    onMouseLeave={(e) => e.target.style.color = "var(--text-secondary)"}
                  >
                    Edit Details
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteFamily(family.id); }}
                    style={{ background: "none", border: "none", color: "var(--text-secondary)", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", transition: "color 0.2s" }}
                    onMouseEnter={(e) => e.target.style.color = "var(--danger)"}
                    onMouseLeave={(e) => e.target.style.color = "var(--text-secondary)"}
                  >
                    Remove
                  </button>
                </div>
              </motion.div>
            ))}

            {/* Add family card */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <button
                onClick={() => setShowAddModal(true)}
                className="glass"
                style={{
                  width: "320px", height: "100%", minHeight: "260px",
                  border: "2px dashed var(--border-secondary)", background: "transparent",
                  color: "var(--text-tertiary)", cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  gap: "0.75rem", fontSize: "1.1rem", transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)", borderRadius: "20px"
                }}
                onMouseEnter={(e) => { e.target.style.borderColor = "var(--accent-primary)"; e.target.style.color = "var(--accent-primary)"; }}
                onMouseLeave={(e) => { e.target.style.borderColor = "var(--border-secondary)"; e.target.style.color = "var(--text-tertiary)"; }}
              >
                <div style={{ width: "50px", height: "50px", borderRadius: "50%", background: "var(--bg-tertiary)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)" }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                </div>
                <span style={{ fontWeight: 700 }}>Initialize New Vault</span>
              </button>
            </motion.div>
          </motion.div>
        </main>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showAddModal && <AddFamilyModal onClose={() => setShowAddModal(false)} />}
        {editingFamily && <EditFamilyModal family={editingFamily} onClose={() => setEditingFamily(null)} />}
      </AnimatePresence>
    </div>
  );
};

export default DashboardHome;
