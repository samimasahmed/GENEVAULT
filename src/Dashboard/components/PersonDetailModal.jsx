import { useAppStore } from "../../store/appStore";
import { useState } from "react";
import { motion } from "framer-motion";
import { fileAPI } from "../../api/fileAPI";

export default function PersonDetailModal({ familyId, person, onClose }) {
  const {
    getParents, getChildren, getSpouse, getSiblings,
    addRelationship, removeRelationship, families, updateMember,
  } = useAppStore();

  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];
  const relationships = family?.relationships || [];

  const parents = getParents(familyId, person.id);
  const children = getChildren(familyId, person.id);
  const spouse = getSpouse(familyId, person.id);
  const siblings = getSiblings(familyId, person.id);

  const [activeTab, setActiveTab] = useState("profile");
  const [relationType, setRelationType] = useState("");
  const [targetPerson, setTargetPerson] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  // Download a document via signed URL or public URL
  const handleDownload = async (doc) => {
    if (doc.url) {
      window.open(doc.url, "_blank");
      return;
    }
    if (!doc.id) return;
    setDownloadingId(doc.id);
    try {
      const res = await fileAPI.getDownloadUrl(doc.id);
      window.open(res.data.url, "_blank");
    } catch (err) {
      console.error("Download failed:", err);
      alert("Failed to download file. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  };

  // Delete a document from storage and state
  const handleDeleteDoc = async (doc, index) => {
    if (!window.confirm(`Delete "${doc.name || "this document"}"?`)) return;
    if (doc.id) {
      try {
        await fileAPI.delete(doc.id);
      } catch (err) {
        console.error("Failed to delete from storage:", err);
      }
    }
    const updatedDocs = [...(person.documents || [])];
    updatedDocs.splice(index, 1);
    updateMember(familyId, person.id, { documents: updatedDocs });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const availableMembers = members.filter(
    (m) => m.id !== person.id && !parents.find((p) => p.id === m.id) && !children.find((c) => c.id === m.id) && (!spouse || spouse.id !== m.id),
  );

  const handleAdd = () => {
    if (!relationType || !targetPerson) return;
    if (relationType === "parent") addRelationship(familyId, targetPerson, person.id, "parent");
    else if (relationType === "child") addRelationship(familyId, person.id, targetPerson, "parent");
    else if (relationType === "spouse") addRelationship(familyId, person.id, targetPerson, "spouse");
    setRelationType(""); setTargetPerson("");
  };

  const handleRemoveRelationship = (relId) => {
    if (relId && window.confirm("Remove this relationship?")) removeRelationship(familyId, relId);
  };

  const getRelationshipId = (fromId, toId, type) => {
    return relationships.find((r) => r.type === type && ((r.from === fromId && r.to === toId) || (r.from === toId && r.to === fromId)))?.id;
  };

  const age = person.dob ? Math.floor((new Date() - new Date(person.dob)) / 31557600000) : null;

  const bgGradient =
    person.gender === "male"
      ? "linear-gradient(135deg, #3b82f6, #6366f1)"
      : person.gender === "female"
        ? "linear-gradient(135deg, #ec4899, #f472b6)"
        : "linear-gradient(135deg, #64748b, #94a3b8)";

  const getInitials = (name) => {
    if (!name) return "?";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const selectStyle = {
    padding: "0.5rem 0.75rem",
    borderRadius: "8px",
    border: "1px solid var(--input-border)",
    background: "var(--input-bg)",
    color: "var(--text-primary)",
    fontSize: "0.8rem",
    outline: "none",
    width: "100%",
  };

  const infoRow = (label, value) => (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "0.5rem 0", borderBottom: "1px solid var(--border-primary)" }}>
      <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: "0.8rem", color: "var(--text-primary)", fontWeight: 600 }}>{value || "—"}</span>
    </div>
  );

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
        style={{
          background: "var(--bg-elevated)",
          borderRadius: "20px",
          width: "750px",
          maxHeight: "85vh",
          overflowY: "auto",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid var(--border-primary)",
        }}
      >
        {/* Header with close button and tab toggle */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1rem 1.5rem",
          borderBottom: "1px solid var(--border-primary)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>{person.name}</h2>
            {person.gender && (
              <span style={{
                fontSize: "0.7rem",
                padding: "0.15rem 0.5rem",
                borderRadius: "999px",
                fontWeight: 600,
                background: person.gender === "male" ? "var(--info-bg)" : "rgba(236,72,153,0.1)",
                color: person.gender === "male" ? "#3b82f6" : "#ec4899",
              }}>
                {person.gender === "male" ? "♂ Male" : person.gender === "female" ? "♀ Female" : "Other"}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: "var(--bg-tertiary)",
              border: "1px solid var(--border-primary)",
              borderRadius: "8px",
              width: "30px",
              height: "30px",
              color: "var(--text-secondary)",
              fontSize: "1.1rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        </div>

        {/* Tab Navigation */}
        <div style={{
          display: "flex",
          gap: "0",
          borderBottom: "1px solid var(--border-primary)",
          padding: "0 1.5rem",
        }}>
          {[
            { id: "profile", label: "Profile & Medical" },
            { id: "relations", label: "Relationships" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "0.75rem 1.25rem",
                border: "none",
                background: "transparent",
                color: activeTab === tab.id ? "var(--accent-primary)" : "var(--text-secondary)",
                fontWeight: activeTab === tab.id ? 700 : 500,
                fontSize: "0.85rem",
                cursor: "pointer",
                borderBottom: activeTab === tab.id ? "2px solid var(--accent-primary)" : "2px solid transparent",
                transition: "all 0.2s",
                marginBottom: "-1px",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ padding: "1.5rem" }}>

          {/* ========== PROFILE & MEDICAL TAB ========== */}
          {activeTab === "profile" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
              {/* Left: Profile Details */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {/* Photo + Name */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "1.25rem", background: "var(--bg-tertiary)", borderRadius: "14px" }}>
                  {person.photo ? (
                    <img src={person.photo} alt={person.name} style={{ width: "90px", height: "90px", borderRadius: "50%", objectFit: "cover", border: `2px solid ${person.gender === "male" ? "#3b82f6" : person.gender === "female" ? "#ec4899" : "var(--border-primary)"}`, marginBottom: "0.75rem" }} />
                  ) : (
                    <div style={{ width: "90px", height: "90px", borderRadius: "50%", background: bgGradient, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", fontWeight: 800, marginBottom: "0.75rem" }}>
                      {getInitials(person.name)}
                    </div>
                  )}
                  <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "1.1rem" }}>{person.name}</div>
                  {age !== null && (
                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "0.2rem" }}>{age} years old</div>
                  )}
                </div>

                {/* Info Fields */}
                <div style={{ background: "var(--card-bg)", borderRadius: "12px", border: "1px solid var(--border-primary)", padding: "1rem" }}>
                  <h4 style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "0.5rem" }}>Details</h4>
                  {infoRow("Date of Birth", person.dob || null)}
                  {infoRow("Age", age !== null ? `${age} years` : null)}
                  {infoRow("Gender", person.gender ? person.gender.charAt(0).toUpperCase() + person.gender.slice(1) : null)}
                  {infoRow("Blood Type", person.bloodType || null)}
                  {infoRow("Height", person.height ? `${person.height} cm` : null)}
                </div>
              </div>

              {/* Right: Medical Records */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ background: "var(--card-bg)", borderRadius: "12px", border: "1px solid var(--border-primary)", padding: "1rem", flex: 1 }}>
                  <h4 style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "0.75rem" }}>Medical Records</h4>

                  {(!person.documents || person.documents.length === 0) ? (
                    <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                      <div style={{ marginBottom: "0.75rem", display: "flex", justifyContent: "center" }}>
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                        </svg>
                      </div>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", fontWeight: 500 }}>No medical records</p>
                      <p style={{ color: "var(--text-tertiary)", fontSize: "0.75rem" }}>Upload records via the "Edit Person" option in the People tab.</p>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {person.documents.map((doc, i) => (
                        <div key={doc.id || i} style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.6rem",
                          padding: "0.6rem 0.75rem",
                          borderRadius: "8px",
                          background: "var(--bg-tertiary)",
                        }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                          </svg>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.name || `Document ${i + 1}`}</div>
                            <div style={{ fontSize: "0.65rem", color: "var(--text-tertiary)" }}>{doc.type || "Medical Record"}{doc.size ? ` · ${formatFileSize(doc.size)}` : ""}</div>
                          </div>
                          <button
                            onClick={() => handleDownload(doc)}
                            disabled={downloadingId === doc.id}
                            style={{
                              background: "none", border: "none",
                              color: "var(--accent-primary)", fontSize: "0.7rem",
                              fontWeight: 600, cursor: "pointer",
                              padding: "0.2rem 0.4rem", borderRadius: "4px",
                              opacity: downloadingId === doc.id ? 0.5 : 1,
                            }}
                            title="View / Download"
                          >
                            {downloadingId === doc.id ? "..." : "View"}
                          </button>
                          <button
                            onClick={() => handleDeleteDoc(doc, i)}
                            style={{
                              background: "none", border: "none",
                              color: "var(--danger)", fontSize: "0.9rem",
                              cursor: "pointer", padding: "0 0.25rem",
                              lineHeight: 1,
                            }}
                            title="Delete document"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Family Info */}
                <div style={{ background: "var(--card-bg)", borderRadius: "12px", border: "1px solid var(--border-primary)", padding: "1rem" }}>
                  <h4 style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "0.5rem" }}>Family Summary</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                    {[
                      { label: "Parents", count: parents.length, color: "#3b82f6" },
                      { label: "Spouse", count: spouse ? 1 : 0, color: "#10b981" },
                      { label: "Children", count: children.length, color: "#8b5cf6" },
                      { label: "Siblings", count: siblings.length, color: "#f59e0b" },
                    ].map((item) => (
                      <div key={item.label} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.4rem 0.6rem", borderRadius: "8px", background: "var(--bg-tertiary)" }}>
                        <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: item.color, flexShrink: 0 }} />
                        <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{item.label}</span>
                        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-primary)", marginLeft: "auto" }}>{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========== RELATIONSHIPS TAB ========== */}
          {activeTab === "relations" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

              {/* Add Relationship */}
              <div style={{ padding: "1rem", borderRadius: "12px", background: "var(--bg-tertiary)", border: "1px solid var(--border-primary)" }}>
                <h4 style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.75rem" }}>Add Relationship</h4>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <select style={selectStyle} value={relationType} onChange={(e) => { setRelationType(e.target.value); setTargetPerson(""); }}>
                    <option value="">Select Type</option>
                    <option value="parent" disabled={parents.length >= 2}>Add Parent</option>
                    <option value="spouse" disabled={!!spouse}>Add Spouse</option>
                    <option value="child">Add Child</option>
                  </select>
                  <select style={selectStyle} value={targetPerson} onChange={(e) => setTargetPerson(e.target.value)} disabled={!relationType}>
                    <option value="">Select Person</option>
                    {availableMembers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <button
                  onClick={handleAdd}
                  disabled={!relationType || !targetPerson}
                  style={{
                    width: "100%",
                    padding: "0.55rem",
                    borderRadius: "8px",
                    border: "none",
                    background: (!relationType || !targetPerson) ? "var(--text-tertiary)" : "var(--accent-primary)",
                    color: "#fff",
                    fontWeight: 600,
                    fontSize: "0.8rem",
                    cursor: (!relationType || !targetPerson) ? "not-allowed" : "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  Add Relationship
                </button>
              </div>

              {/* Existing Relationships */}
              {[
                { title: "Parents", items: parents, type: "parent", color: "#3b82f6", emptyText: "No parents" },
                { title: "Spouse", items: spouse ? [spouse] : [], type: "spouse", color: "#10b981", emptyText: "No spouse" },
                { title: "Children", items: children, type: "child", color: "#8b5cf6", emptyText: "No children" },
              ].map((section) => (
                <div key={section.title}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: section.color }} />
                    <h4 style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>{section.title}</h4>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-tertiary)" }}>({section.items.length})</span>
                  </div>
                  {section.items.length === 0 ? (
                    <p style={{ color: "var(--text-tertiary)", fontSize: "0.75rem", marginLeft: "1.25rem" }}>{section.emptyText}</p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                      {section.items.map((item) => (
                        <div key={item.id} style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "0.55rem 0.75rem",
                          borderRadius: "8px",
                          background: "var(--bg-tertiary)",
                        }}>
                          <span style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.85rem" }}>{item.name}</span>
                          <button
                            onClick={() => handleRemoveRelationship(getRelationshipId(
                              section.type === "parent" ? item.id : person.id,
                              section.type === "parent" ? person.id : item.id,
                              section.type === "spouse" ? "spouse" : "parent",
                            ))}
                            style={{
                              background: "none",
                              border: "none",
                              color: "var(--danger)",
                              fontSize: "0.7rem",
                              fontWeight: 600,
                              cursor: "pointer",
                              padding: "0.15rem 0.4rem",
                              borderRadius: "6px",
                              transition: "background 0.2s",
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = "var(--danger-bg)"}
                            onMouseLeave={(e) => e.currentTarget.style.background = "none"}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Auto-detected siblings */}
              {siblings.length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#f59e0b" }} />
                    <h4 style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>Siblings</h4>
                    <span style={{ fontSize: "0.65rem", color: "var(--text-tertiary)", fontStyle: "italic" }}>(auto-detected)</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                    {siblings.map((s) => (
                      <div key={s.id} style={{ padding: "0.55rem 0.75rem", borderRadius: "8px", background: "var(--bg-tertiary)", fontWeight: 600, color: "var(--text-primary)", fontSize: "0.85rem" }}>
                        {s.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
