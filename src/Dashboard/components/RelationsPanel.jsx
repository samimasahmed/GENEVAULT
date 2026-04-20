import { useState } from "react";
import { useAppStore } from "../../store/appStore";
import EditPersonModal from "./EditPersonModal";
import { motion, AnimatePresence } from "framer-motion";

const ADD_NEW = "__add_new__";

export default function RelationsPanel({ familyId }) {
  const { families, addRelationship, removeRelationship } = useAppStore();
  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];
  const relationships = family?.relationships || [];

  const [activeTab, setActiveTab] = useState("parents");
  const [addPersonFor, setAddPersonFor] = useState(null);

  // Form state
  const [childSelect, setChildSelect] = useState("");
  const [fatherSelect, setFatherSelect] = useState("");
  const [motherSelect, setMotherSelect] = useState("");
  const [personSelect, setPersonSelect] = useState("");
  const [spouseSelect, setSpouseSelect] = useState("");
  const [parent1Select, setParent1Select] = useState("");
  const [parent2Select, setParent2Select] = useState("");
  const [childForParentSelect, setChildForParentSelect] = useState("");

  const [successMsg, setSuccessMsg] = useState("");

  const getPerson = (id) => members.find((m) => m.id === id);
  const getPersonName = (id) => getPerson(id)?.name || "Unknown";

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const findParentRel = (childId, gender) =>
    relationships.find(
      (r) => r.type === "parent" && r.to === childId && getPerson(r.from)?.gender === gender,
    );

  const setFather = (childId, fatherId) => {
    const old = findParentRel(childId, "male");
    if (old) removeRelationship(familyId, old.id);
    if (fatherId) addRelationship(familyId, fatherId, childId, "parent");
  };

  const setMother = (childId, motherId) => {
    const old = findParentRel(childId, "female");
    if (old) removeRelationship(familyId, old.id);
    if (motherId) addRelationship(familyId, motherId, childId, "parent");
  };

  const handleSetParentsApply = () => {
    if (!childSelect) return;
    if (fatherSelect && fatherSelect !== ADD_NEW) setFather(childSelect, fatherSelect);
    else if (fatherSelect === "") setFather(childSelect, null);
    if (motherSelect && motherSelect !== ADD_NEW) setMother(childSelect, motherSelect);
    else if (motherSelect === "") setMother(childSelect, null);
    showSuccess(`Parents updated for ${getPersonName(childSelect)}`);
    setChildSelect(""); setFatherSelect(""); setMotherSelect("");
  };

  const handleFatherChange = (v) => {
    if (v === ADD_NEW) {
      if (!childSelect) return;
      setAddPersonFor({ role: "father", childId: childSelect });
    } else {
      setFatherSelect(v);
    }
  };

  const handleMotherChange = (v) => {
    if (v === ADD_NEW) {
      if (!childSelect) return;
      setAddPersonFor({ role: "mother", childId: childSelect });
    } else {
      setMotherSelect(v);
    }
  };

  const handleLinkSpouse = () => {
    if (!personSelect || !spouseSelect) return;
    const exists = relationships.some(
      (r) => r.type === "spouse" && ((r.from === personSelect && r.to === spouseSelect) || (r.from === spouseSelect && r.to === personSelect)),
    );
    if (exists) return;
    addRelationship(familyId, personSelect, spouseSelect, "spouse");
    showSuccess(`${getPersonName(personSelect)} & ${getPersonName(spouseSelect)} linked as spouses`);
    setPersonSelect(""); setSpouseSelect("");
  };

  const handleSpouseChange = (v) => {
    if (v === ADD_NEW) {
      if (!personSelect) return;
      setAddPersonFor({ role: "spouse", personId: personSelect });
    } else {
      setSpouseSelect(v);
    }
  };

  const handleAddChild = () => {
    const parentIds = [parent1Select, parent2Select].filter(Boolean);
    if (parentIds.length === 0 || !childForParentSelect) return;
    parentIds.forEach((pid) => {
      const exists = relationships.some((r) => r.type === "parent" && r.from === pid && r.to === childForParentSelect);
      if (!exists) addRelationship(familyId, pid, childForParentSelect, "parent");
    });
    showSuccess(`Child linked to parent(s)`);
    setParent1Select(""); setParent2Select(""); setChildForParentSelect("");
  };

  const handleChildForParentChange = (v) => {
    if (v === ADD_NEW) {
      const ids = [parent1Select, parent2Select].filter(Boolean);
      if (ids.length === 0) return;
      setAddPersonFor({ role: "child", parentIds: ids });
    } else {
      setChildForParentSelect(v);
    }
  };

  const handleAddPersonAdded = (newId) => {
    if (!addPersonFor) return;
    const { role, childId, personId, parentIds } = addPersonFor;
    if (role === "father" && childId) setFather(childId, newId);
    else if (role === "mother" && childId) setMother(childId, newId);
    else if (role === "spouse" && personId) addRelationship(familyId, personId, newId, "spouse");
    else if (role === "child" && parentIds?.length) parentIds.forEach((pid) => addRelationship(familyId, pid, newId, "parent"));
    setAddPersonFor(null);
  };

  const getAddPersonInitial = () => {
    if (!addPersonFor) return {};
    if (addPersonFor.role === "father") return { name: "", gender: "male", dob: "", height: "", bloodType: "", documents: [] };
    if (addPersonFor.role === "mother") return { name: "", gender: "female", dob: "", height: "", bloodType: "", documents: [] };
    return { name: "", gender: "", dob: "", height: "", bloodType: "", documents: [] };
  };

  const tabs = [
    { id: "parents", label: "Set Parents", icon: "" },
    { id: "spouse", label: "Link Spouse", icon: "💑" },
    { id: "child", label: "Add Child", icon: "👶" },
  ];

  const parentRelations = relationships.filter((r) => r.type === "parent");
  const spouseRelations = relationships.filter((r) => r.type === "spouse");

  const selectStyle = {
    width: "100%",
    padding: "0.65rem 1rem",
    borderRadius: "10px",
    border: "1px solid var(--input-border)",
    background: "var(--input-bg)",
    color: "var(--text-primary)",
    fontSize: "0.85rem",
    outline: "none",
    transition: "border-color 0.2s",
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.75rem",
    fontWeight: 600,
    color: "var(--text-secondary)",
    marginBottom: "0.35rem",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" style={{ maxWidth: "640px", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.25rem" }}>Relationships</h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", margin: 0 }}>
          Connect family members by setting parents, linking spouses, or adding children.
        </p>
      </motion.div>

      {/* Success Toast */}
      <AnimatePresence>
        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              padding: "0.75rem 1rem",
              borderRadius: "10px",
              background: "var(--success-bg)",
              border: "1px solid var(--success-border)",
              color: "var(--success)",
              fontSize: "0.85rem",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}>
            ✓ {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tab Navigation */}
      <motion.div variants={itemVariants} style={{
        display: "flex",
        gap: "0.5rem",
        background: "var(--bg-tertiary)",
        borderRadius: "12px",
        padding: "0.35rem",
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1,
              padding: "0.65rem 0.75rem",
              borderRadius: "10px",
              border: "none",
              background: activeTab === tab.id ? "var(--card-bg)" : "transparent",
              color: activeTab === tab.id ? "var(--text-primary)" : "var(--text-secondary)",
              fontWeight: activeTab === tab.id ? 700 : 500,
              fontSize: "0.85rem",
              cursor: "pointer",
              boxShadow: activeTab === tab.id ? "var(--shadow-sm)" : "none",
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.4rem",
            }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </motion.div>

      {/* Tab Content */}
      <motion.div
        variants={itemVariants}
        className="theme-transition"
        style={{
          background: "var(--card-bg)",
          borderRadius: "16px",
          border: "1px solid var(--border-primary)",
          boxShadow: "var(--shadow-sm)",
          padding: "1.5rem",
        }}
      >
        <AnimatePresence mode="wait">
          {/* Set Parents Tab */}
          {activeTab === "parents" && (
            <motion.div 
              key="parents"
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label style={labelStyle}>Select Child</label>
              <select style={selectStyle} value={childSelect} onChange={(e) => setChildSelect(e.target.value)}>
                <option value="">Choose a person...</option>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>

            {childSelect && (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={labelStyle}>Father</label>
                    <select style={selectStyle} value={fatherSelect} onChange={(e) => handleFatherChange(e.target.value)}>
                      <option value="">— None —</option>
                      {members.filter((m) => m.gender === "male" || !m.gender).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                      <option value={ADD_NEW}>+ Add new person</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Mother</label>
                    <select style={selectStyle} value={motherSelect} onChange={(e) => handleMotherChange(e.target.value)}>
                      <option value="">— None —</option>
                      {members.filter((m) => m.gender === "female" || !m.gender).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                      <option value={ADD_NEW}>+ Add new person</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleSetParentsApply}
                  style={{
                    width: "100%",
                    padding: "0.7rem",
                    borderRadius: "10px",
                    background: "var(--accent-primary)",
                    color: "#fff",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    border: "none",
                    cursor: "pointer",
                    transition: "opacity 0.2s",
                  }}
                >
                  Apply Parents
                </button>
              </>
            )}
          </motion.div>
        )}

        {/* Link Spouse Tab */}
        {activeTab === "spouse" && (
          <motion.div 
            key="spouse"
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div>
                <label style={labelStyle}>Person</label>
                <select style={selectStyle} value={personSelect} onChange={(e) => setPersonSelect(e.target.value)}>
                  <option value="">Choose...</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Spouse</label>
                <select style={selectStyle} value={spouseSelect} onChange={(e) => handleSpouseChange(e.target.value)}>
                  <option value="">Choose...</option>
                  {members.filter((m) => m.id !== personSelect).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  <option value={ADD_NEW}>+ Add new person</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleLinkSpouse}
              disabled={!personSelect || !spouseSelect}
              style={{
                width: "100%",
                padding: "0.7rem",
                borderRadius: "10px",
                background: (!personSelect || !spouseSelect) ? "var(--text-tertiary)" : "var(--success)",
                color: "#fff",
                fontWeight: 600,
                fontSize: "0.85rem",
                border: "none",
                cursor: (!personSelect || !spouseSelect) ? "not-allowed" : "pointer",
                transition: "all 0.2s",
              }}
            >
              Link as Spouses
            </button>
          </motion.div>
        )}

        {/* Add Child Tab */}
        {activeTab === "child" && (
          <motion.div 
            key="child"
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div>
                <label style={labelStyle}>Parent 1</label>
                <select style={selectStyle} value={parent1Select} onChange={(e) => setParent1Select(e.target.value)}>
                  <option value="">Choose...</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Parent 2 (optional)</label>
                <select style={selectStyle} value={parent2Select} onChange={(e) => setParent2Select(e.target.value)}>
                  <option value="">— None —</option>
                  {members.filter((m) => m.id !== parent1Select).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Child</label>
              <select style={selectStyle} value={childForParentSelect} onChange={(e) => handleChildForParentChange(e.target.value)}>
                <option value="">Choose...</option>
                {members.filter((m) => m.id !== parent1Select && m.id !== parent2Select).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                <option value={ADD_NEW}>+ Add new person</option>
              </select>
            </div>

            <button
              onClick={handleAddChild}
              disabled={!parent1Select || !childForParentSelect}
              style={{
                width: "100%",
                padding: "0.7rem",
                borderRadius: "10px",
                background: (!parent1Select || !childForParentSelect) ? "var(--text-tertiary)" : "var(--accent-secondary)",
                color: "#fff",
                fontWeight: 600,
                fontSize: "0.85rem",
                border: "none",
                cursor: (!parent1Select || !childForParentSelect) ? "not-allowed" : "pointer",
                transition: "all 0.2s",
              }}
            >
              Add as Child
            </button>
          </motion.div>
        )}
        </AnimatePresence>
      </motion.div>

      {/* Existing Relationships Summary */}
      {relationships.length > 0 && (
        <motion.div
          variants={itemVariants}
          className="theme-transition"
          style={{
            background: "var(--card-bg)",
            borderRadius: "16px",
            border: "1px solid var(--border-primary)",
            boxShadow: "var(--shadow-sm)",
            padding: "1.5rem",
          }}
        >
          <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1rem" }}>
            Active Relationships
            <span style={{ marginLeft: "0.5rem", fontSize: "0.8rem", fontWeight: 500, color: "var(--text-tertiary)" }}>({relationships.length})</span>
          </h3>

          {/* Parent Relations */}
          {parentRelations.length > 0 && (
            <div style={{ marginBottom: spouseRelations.length > 0 ? "1rem" : 0 }}>
              <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "0.5rem" }}>Parent → Child</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {parentRelations.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.6rem 0.75rem",
                      borderRadius: "8px",
                      background: "var(--bg-tertiary)",
                    }}
                  >
                    <span style={{ color: "var(--text-primary)", fontSize: "0.85rem" }}>
                      <strong>{getPersonName(r.from)}</strong>
                      <span style={{ color: "var(--text-tertiary)", margin: "0 0.4rem" }}>→</span>
                      {getPersonName(r.to)}
                    </span>
                    <button
                      onClick={() => removeRelationship(familyId, r.id)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--danger)",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        padding: "0.2rem 0.5rem",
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
            </div>
          )}

          {/* Spouse Relations */}
          {spouseRelations.length > 0 && (
            <div>
              <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "0.5rem" }}>Spouses</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {spouseRelations.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.6rem 0.75rem",
                      borderRadius: "8px",
                      background: "var(--bg-tertiary)",
                    }}
                  >
                    <span style={{ color: "var(--text-primary)", fontSize: "0.85rem" }}>
                      <strong>{getPersonName(r.from)}</strong>
                      <span style={{ color: "var(--success)", margin: "0 0.4rem" }}>♥</span>
                      <strong>{getPersonName(r.to)}</strong>
                    </span>
                    <button
                      onClick={() => removeRelationship(familyId, r.id)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--danger)",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        padding: "0.2rem 0.5rem",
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
            </div>
          )}
        </motion.div>
      )}

      {addPersonFor && (
        <EditPersonModal
          familyId={familyId}
          person={getAddPersonInitial()}
          isNew={true}
          onClose={() => setAddPersonFor(null)}
          onAdded={handleAddPersonAdded}
        />
      )}
    </motion.div>
  );
}
