import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "../../store/appStore";
import { fileAPI } from "../../api/fileAPI";

const AddFamilyModal = ({ onClose }) => {
  const { addFamily } = useAppStore();
  const [familyName, setFamilyName] = useState("");
  const [members, setMembers] = useState([]);
  const [uploading, setUploading] = useState(false);

  const createEmptyMember = () => ({
    id: crypto.randomUUID(),
    name: "",
    dob: "",
    gender: "",
    height: "",
    bloodType: "",
    photo: null,
    photoPreview: null,
    documents: [],
  });

  const handlePhotoUpload = async (memberId, file) => {
    if (!file) return;

    // Show instant preview
    const reader = new FileReader();
    reader.onloadend = () => {
      updateMember(memberId, "photoPreview", reader.result);
    };
    reader.readAsDataURL(file);

    // Upload to Supabase Storage
    setUploading(true);
    try {
      const res = await fileAPI.upload([file], memberId, "pending", "photo");
      const uploaded = res.data.files[0];
      if (uploaded?.publicUrl) {
        updateMember(memberId, "photo", uploaded.publicUrl);
        updateMember(memberId, "photoFileId", uploaded.id);
      }
    } catch (err) {
      console.error("Photo upload failed:", err);
      // Fallback: use the preview as photo
      setMembers((prev) =>
        prev.map((m) => {
          if (m.id === memberId && m.photoPreview) {
            return { ...m, photo: m.photoPreview };
          }
          return m;
        })
      );
    } finally {
      setUploading(false);
    }
  };

  const addMember = () => setMembers((prev) => [...prev, createEmptyMember()]);
  const updateMember = (id, field, value) => setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  const removeMember = (id) => setMembers((prev) => prev.filter((m) => m.id !== id));

  const handleSave = () => {
    if (!familyName.trim()) { alert("Please enter a family name"); return; }
    // Clean up preview fields before saving
    const cleanMembers = members.map(({ photoPreview, ...rest }) => rest);
    addFamily({ name: familyName, members: cleanMembers });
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
    <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{ position: "absolute", inset: 0, background: "var(--bg-overlay)" }}
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="theme-transition" 
        style={{ position: "relative", zIndex: 1, background: "var(--bg-elevated)", borderRadius: "20px", width: "600px", maxHeight: "85vh", overflowY: "auto", boxShadow: "var(--shadow-xl)", border: "1px solid var(--border-primary)" }}
      >
        <div style={{ position: "sticky", top: 0, background: "var(--bg-elevated)", borderBottom: "1px solid var(--border-primary)", padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 1 }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>Create New Family</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-tertiary)", fontSize: "1.5rem", cursor: "pointer", lineHeight: 1 }}>×</button>
        </div>

        <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Family Name *</label>
            <input style={inputStyle} placeholder="Family name" value={familyName} onChange={(e) => setFamilyName(e.target.value)} />
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>Family Members</label>
              <button onClick={addMember} style={{ background: "none", border: "none", color: "var(--accent-primary)", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}>+ Add Member</button>
            </div>

            {members.length === 0 && (
              <p style={{ fontSize: "0.85rem", color: "var(--text-tertiary)", textAlign: "center", padding: "2rem", border: "2px dashed var(--border-secondary)", borderRadius: "12px" }}>
                No members added yet. Click "Add Member" to start.
              </p>
            )}

            {members.map((m, index) => (
              <div key={m.id} style={{ border: "1px solid var(--border-primary)", borderRadius: "12px", padding: "1rem", marginBottom: "0.75rem", background: "var(--bg-tertiary)", position: "relative" }}>
                <button onClick={() => removeMember(m.id)} style={{ position: "absolute", top: "0.5rem", right: "0.5rem", background: "none", border: "none", color: "var(--text-tertiary)", fontSize: "1.25rem", cursor: "pointer" }}>×</button>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-tertiary)", marginBottom: "0.75rem" }}>Member {index + 1}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                  <input style={{ ...inputStyle, gridColumn: "1 / -1" }} placeholder="Full Name" value={m.name} onChange={(e) => updateMember(m.id, "name", e.target.value)} />
                  <input type="date" style={inputStyle} value={m.dob} onChange={(e) => updateMember(m.id, "dob", e.target.value)} />
                  <select style={inputStyle} value={m.gender} onChange={(e) => updateMember(m.id, "gender", e.target.value)}>
                    <option value="">Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: "0.75rem", marginTop: "0.25rem" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "var(--input-bg)", border: "1px solid var(--border-primary)", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                      {(m.photoPreview || m.photo) ? (
                        <img src={m.photoPreview || m.photo} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      )}
                    </div>
                    <input type="file" accept="image/*" style={{ ...inputStyle, flex: 1, padding: "0.4rem 0.75rem", fontSize: "0.8rem" }} onChange={(e) => handlePhotoUpload(m.id, e.target.files[0])} title="Upload Photo" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: "sticky", bottom: 0, background: "var(--bg-tertiary)", borderTop: "1px solid var(--border-primary)", padding: "1rem 1.5rem", display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
          <button onClick={onClose} style={{ padding: "0.6rem 1.25rem", borderRadius: "10px", border: "1px solid var(--border-primary)", background: "var(--card-bg)", color: "var(--text-primary)", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" }}>Cancel</button>
          <button
            onClick={handleSave}
            disabled={uploading}
            style={{
              padding: "0.6rem 1.25rem", borderRadius: "10px", border: "none",
              background: uploading ? "var(--text-tertiary)" : "var(--accent-primary)",
              color: "#ffffff", fontWeight: 600, fontSize: "0.85rem",
              cursor: uploading ? "not-allowed" : "pointer",
            }}
          >
            {uploading ? "Uploading..." : "Create Family"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AddFamilyModal;
