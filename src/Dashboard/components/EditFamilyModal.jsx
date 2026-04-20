import { useState } from "react";
import { useAppStore } from "../../store/appStore";
import { motion } from "framer-motion";

const EditFamilyModal = ({ family, onClose }) => {
  const { updateFamily } = useAppStore();
  const [familyName, setFamilyName] = useState(family.name);

  const handleSave = () => {
    if (!familyName.trim()) { alert("Please enter a family name"); return; }
    updateFamily(family.id, { name: familyName });
    onClose();
  };

  const inputStyle = {
    width: "100%",
    padding: "0.6rem 1rem",
    borderRadius: "10px",
    border: "1px solid var(--input-border)",
    background: "var(--input-bg)",
    color: "var(--text-primary)",
    fontSize: "0.9rem",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, background: "var(--bg-overlay)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="theme-transition" 
        style={{ background: "var(--bg-elevated)", borderRadius: "20px", width: "450px", boxShadow: "var(--shadow-xl)", border: "1px solid var(--border-primary)" }}
      >
        <div style={{ borderBottom: "1px solid var(--border-primary)", padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>Edit Family</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-tertiary)", fontSize: "1.5rem", cursor: "pointer", lineHeight: 1 }}>×</button>
        </div>

        <div style={{ padding: "1.5rem" }}>
          <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Family Name</label>
          <input style={inputStyle} placeholder="Enter family name" value={familyName} onChange={(e) => setFamilyName(e.target.value)} autoFocus />
        </div>

        <div style={{ background: "var(--bg-tertiary)", borderTop: "1px solid var(--border-primary)", padding: "1rem 1.5rem", display: "flex", justifyContent: "flex-end", gap: "0.75rem", borderRadius: "0 0 20px 20px" }}>
          <button onClick={onClose} style={{ padding: "0.6rem 1.25rem", borderRadius: "10px", border: "1px solid var(--border-primary)", background: "var(--card-bg)", color: "var(--text-primary)", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" }}>Cancel</button>
          <button onClick={handleSave} style={{ padding: "0.6rem 1.25rem", borderRadius: "10px", border: "none", background: "var(--accent-primary)", color: "#ffffff", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" }}>Save Changes</button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default EditFamilyModal;
