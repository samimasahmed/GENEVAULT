import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../../store/appStore";
import EditPersonModal from "./EditPersonModal";

export default function PeoplePanel({ familyId }) {
  const { families, deleteMember } = useAppStore();
  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];

  const [editingPerson, setEditingPerson] = useState(null);

  const createEmptyPerson = () => ({
    name: "",
    dob: "",
    gender: "",
    height: "",
    bloodType: "",
    photo: null,
    documents: [],
  });

  const handleDelete = (memberId) => {
    if (window.confirm("Delete this person and all their relationships?")) {
      deleteMember(familyId, memberId);
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <div style={{ maxWidth: "1200px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.25rem" }}>Family Members</h2>
          <p style={{ color: "var(--text-secondary)", margin: 0, fontSize: "0.9rem" }}>Manage people in your family tree</p>
        </div>
        <button
          onClick={() => setEditingPerson(createEmptyPerson())}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.6rem 1.25rem",
            borderRadius: "10px",
            background: "var(--accent-primary)",
            color: "#ffffff",
            fontSize: "0.85rem",
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
          }}
        >
          <span style={{ fontSize: "1.1rem" }}>+</span> Add Person
        </button>
      </div>

      {/* Empty state */}
      {members.length === 0 && (
        <div
          className="theme-transition"
          style={{
            background: "var(--card-bg)",
            borderRadius: "16px",
            border: "1px solid var(--border-primary)",
            boxShadow: "var(--shadow-sm)",
            padding: "4rem 2rem",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}>👥</div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.5rem" }}>No family members yet</h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>Start building your family tree by adding your first family member</p>
          <button
            onClick={() => setEditingPerson(createEmptyPerson())}
            style={{
              padding: "0.75rem 1.5rem",
              borderRadius: "10px",
              background: "var(--accent-primary)",
              color: "#ffffff",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
            }}
          >
            Add First Person
          </button>
        </div>
      )}

      {/* People grid */}
      {members.length > 0 && (
        <motion.div
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { staggerChildren: 0.05 } }
          }}
          initial="hidden"
          animate="show"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "1.25rem",
          }}
        >
          {members.map((person) => {
            const photoUrl = person.photo instanceof File ? URL.createObjectURL(person.photo) : person.photo;
            const age = person.dob && Math.floor((new Date() - new Date(person.dob)) / 31557600000);
            const bgGradient = person.gender === "male"
              ? "linear-gradient(135deg, #3b82f6, #6366f1)"
              : person.gender === "female"
                ? "linear-gradient(135deg, #ec4899, #f472b6)"
                : "linear-gradient(135deg, #64748b, #94a3b8)";

            return (
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
                }}
                key={person.id}
                className="hover-lift theme-transition"
                style={{
                  borderRadius: "16px",
                  background: "var(--card-bg)",
                  border: "1px solid var(--border-primary)",
                  boxShadow: "var(--shadow-sm)",
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                {/* Delete button */}
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleDelete(person.id)}
                  style={{
                    position: "absolute",
                    top: "0.75rem",
                    right: "0.75rem",
                    zIndex: 10,
                    width: "28px",
                    height: "28px",
                    borderRadius: "8px",
                    background: "var(--card-bg)",
                    border: "1px solid var(--border-primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--text-tertiary)",
                    cursor: "pointer",
                    fontSize: "1rem",
                  }}
                >
                  ×
                </motion.button>

                <div style={{ padding: "1.5rem", textAlign: "center" }}>
                  {/* Avatar/Photo */}
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={person.name}
                      style={{
                        width: "72px",
                        height: "72px",
                        borderRadius: "50%",
                        objectFit: "cover",
                        margin: "0 auto 1rem",
                        border: "3px solid var(--border-primary)",
                        display: "block",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "72px",
                        height: "72px",
                        borderRadius: "50%",
                        background: bgGradient,
                        color: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 1rem",
                        fontSize: "1.5rem",
                        fontWeight: 800,
                      }}
                    >
                      {getInitials(person.name)}
                    </div>
                  )}

                  <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.5rem", fontSize: "1rem" }}>
                    {person.name || "Unnamed"}
                  </h3>

                  {/* Gender badge */}
                  {person.gender && (
                    <div
                      style={{
                        display: "inline-block",
                        padding: "0.2rem 0.6rem",
                        borderRadius: "999px",
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        marginBottom: "0.5rem",
                        background: person.gender === "male" ? "var(--info-bg)" : person.gender === "female" ? "rgba(236, 72, 153, 0.1)" : "var(--bg-tertiary)",
                        color: person.gender === "male" ? "var(--info)" : person.gender === "female" ? "#ec4899" : "var(--text-secondary)",
                        border: `1px solid ${person.gender === "male" ? "var(--info-border)" : person.gender === "female" ? "rgba(236, 72, 153, 0.2)" : "var(--border-primary)"}`,
                      }}
                    >
                      {person.gender === "male" ? "♂ Male" : person.gender === "female" ? "♀ Female" : "⚬ Other"}
                    </div>
                  )}

                  {age && (
                    <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>
                      Age: {age} years
                    </p>
                  )}

                  <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginBottom: "1rem" }}>
                    {person.bloodType && <div>Blood Type: {person.bloodType}</div>}
                    {person.height && <div>Height: {person.height} cm</div>}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setEditingPerson(person)}
                    style={{
                      width: "100%",
                      padding: "0.5rem",
                      borderRadius: "10px",
                      background: "var(--accent-primary)",
                      color: "#ffffff",
                      fontWeight: 600,
                      fontSize: "0.8rem",
                      border: "none",
                      cursor: "pointer",
                      transition: "opacity 0.2s"
                    }}
                  >
                    Edit Details
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Edit modal */}
      <AnimatePresence>
        {editingPerson && (
          <EditPersonModal
            familyId={familyId}
            person={editingPerson}
            onClose={() => setEditingPerson(null)}
            isNew={!editingPerson.id}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
