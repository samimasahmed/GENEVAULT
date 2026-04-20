import { useState } from "react";
import { useAppStore } from "../../store/appStore";
import { motion, AnimatePresence } from "framer-motion";

export default function AIPanel({ familyId }) {
  const { families } = useAppStore();
  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];

  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [selectedMembers, setSelectedMembers] = useState([]);

  const demoResults = {
    individual: [
      { condition: "Mental Health Screening", risk: "Moderate", recommendation: "Regular stress management and mental wellness checkups recommended." },
      { condition: "Vitamin D Deficiency", risk: "Low", recommendation: "Increase sun exposure and consider supplements." },
      { condition: "Sedentary Lifestyle Risk", risk: "Low", recommendation: "Incorporate 30 minutes of physical activity daily." },
    ],
    family: [
      { condition: "Cardiovascular Disease", risk: "High", recommendation: "Strong family pattern detected — all members should have cardiac screening." },
      { condition: "Type 2 Diabetes", risk: "High", recommendation: "Genetic predisposition evident — lifestyle modifications crucial for all." },
      { condition: "Hypertension", risk: "Moderate", recommendation: "Regular blood pressure monitoring recommended for entire family." },
      { condition: "Cholesterol Management", risk: "Moderate", recommendation: "Heart-healthy diet for entire family recommended." },
    ],
    insights: [
      "Preventive care now can reduce future health complications by 60%.",
      "Shared healthy lifestyle changes can reduce genetic risk significantly.",
      "Consider family genetic counseling for inherited conditions.",
      "Early intervention in younger members can prevent future complications.",
    ],
  };

  const toggleMember = (id) => {
    setSelectedMembers((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const analyze = () => {
    if (selectedMembers.length === 0) return;
    setAnalyzing(true);
    setTimeout(() => {
      const risks = selectedMembers.length >= members.length ? demoResults.family : demoResults.individual;
      setResults({
        risks,
        insights: demoResults.insights,
        analyzed: members.filter((m) => selectedMembers.includes(m.id)),
      });
      setAnalyzing(false);
    }, 2000);
  };

  const riskColor = (risk) => {
    if (risk === "High") return { bg: "var(--danger-bg)", text: "var(--danger)", border: "var(--danger-border)" };
    if (risk === "Moderate") return { bg: "var(--warning-bg)", text: "var(--warning)", border: "var(--warning-border)" };
    return { bg: "var(--success-bg)", text: "var(--success)", border: "var(--success-border)" };
  };

  const cardStyle = {
    background: "var(--card-bg)",
    borderRadius: "16px",
    border: "1px solid var(--border-primary)",
    boxShadow: "var(--shadow-sm)",
    padding: "1.5rem",
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  if (members.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: "700px" }}>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.25rem" }}>AI Health Analysis</h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>Analyze genetic patterns to predict potential health risks.</p>
        <motion.div className="theme-transition" style={{ ...cardStyle, textAlign: "center", padding: "3rem" }}>
          <div style={{ fontSize: "3rem", marginBottom: "0.75rem" }}></div>
          <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.5rem" }}>No Family Members Yet</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Add family members first to run AI health analysis.</p>
        </motion.div>
      </motion.div>
    );
  }

  return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        style={{ maxWidth: "700px", display: "flex", flexDirection: "column", gap: "1.5rem" }}
      >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.25rem" }}>AI Health Analysis</h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", margin: 0 }}>Select members and analyze genetic patterns to predict potential health risks.</p>
      </motion.div>

      {!results ? (
        <>
          {/* Member Selection */}
          <motion.div variants={itemVariants} className="theme-transition" style={cardStyle}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>Select Members</h3>
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button onClick={() => setSelectedMembers(members.map((m) => m.id))} style={{ background: "none", border: "none", color: "var(--accent-primary)", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}>Select All</button>
                <button onClick={() => setSelectedMembers([])} style={{ background: "none", border: "none", color: "var(--text-tertiary)", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}>Clear</button>
              </div>
            </div>

            <motion.div 
               variants={containerVariants}
               initial="hidden"
               animate="show"
               style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "0.5rem", marginBottom: "1.25rem" }}>
              {members.map((m) => {
                const selected = selectedMembers.includes(m.id);
                return (
                  <motion.button
                    variants={itemVariants}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    key={m.id}
                    onClick={() => toggleMember(m.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.6rem",
                      padding: "0.6rem 0.75rem",
                      border: `1.5px solid ${selected ? "var(--accent-primary)" : "var(--border-primary)"}`,
                      borderRadius: "10px",
                      background: selected ? "var(--info-bg)" : "transparent",
                      cursor: "pointer",
                      transition: "background 0.2s, border 0.2s",
                      textAlign: "left",
                    }}
                  >
                    <div style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                      background: m.gender === "male" ? "linear-gradient(135deg, #3b82f6, #6366f1)" : m.gender === "female" ? "linear-gradient(135deg, #ec4899, #f472b6)" : "linear-gradient(135deg, #64748b, #94a3b8)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.7rem",
                      fontWeight: 800,
                      flexShrink: 0,
                    }}>
                      {m.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div style={{
                      fontSize: "0.8rem",
                      fontWeight: selected ? 700 : 500,
                      color: "var(--text-primary)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}>
                      {m.name}
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>

            {/* Analyze Button */}
            <motion.button
              whileHover={{ scale: analyzing || selectedMembers.length === 0 ? 1 : 1.02 }}
              whileTap={{ scale: analyzing || selectedMembers.length === 0 ? 1 : 0.98 }}
              onClick={analyze}
              disabled={analyzing || selectedMembers.length === 0}
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "10px",
                background: (analyzing || selectedMembers.length === 0) ? "var(--text-tertiary)" : "var(--accent-gradient)",
                color: "#fff",
                fontWeight: 700,
                fontSize: "0.9rem",
                border: "none",
                cursor: (analyzing || selectedMembers.length === 0) ? "not-allowed" : "pointer",
                transition: "background 0.2s, opacity 0.2s",
                opacity: analyzing ? 0.7 : 1
              }}
            >
              {analyzing ? "Analyzing..." : `Analyze ${selectedMembers.length} Member${selectedMembers.length !== 1 ? "s" : ""}`}
            </motion.button>
          </motion.div>
        </>
      ) : (
        <>
          {/* Results Header */}
          <motion.div variants={itemVariants} style={{ background: "var(--accent-gradient)", borderRadius: "16px", padding: "1.25rem 1.5rem", color: "#fff" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.25rem" }}>Analysis Complete</h3>
            <p style={{ opacity: 0.9, margin: 0, fontSize: "0.85rem" }}>
              Analyzed: {results.analyzed.map((m) => m.name).join(", ")}
            </p>
          </motion.div>

          {/* Risk Factors */}
          <motion.div variants={itemVariants} className="theme-transition" style={cardStyle}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1rem" }}>Risk Factors</h3>
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {results.risks.map((factor, i) => {
                const c = riskColor(factor.risk);
                return (
                  <motion.div variants={itemVariants} key={i} style={{ borderRadius: "12px", border: "1px solid var(--border-primary)", overflow: "hidden" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.85rem 1rem" }}>
                      <span style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.9rem" }}>{factor.condition}</span>
                      <span style={{
                        padding: "0.2rem 0.6rem",
                        borderRadius: "999px",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        background: c.bg,
                        color: c.text,
                        border: `1px solid ${c.border}`,
                      }}>
                        {factor.risk}
                      </span>
                    </div>
                    <div style={{ padding: "0 1rem 0.85rem", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                      💡 {factor.recommendation}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>

          {/* Insights */}
          <motion.div variants={itemVariants} className="theme-transition" style={cardStyle}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1rem" }}>Key Insights</h3>
            <motion.div initial="hidden" animate="show" variants={containerVariants} style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {results.insights.map((insight, i) => (
                <motion.div variants={itemVariants} key={i} style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.6rem",
                  padding: "0.6rem 0.75rem",
                  background: "var(--bg-tertiary)",
                  borderRadius: "8px",
                }}>
                  <span style={{ color: "var(--accent-primary)", fontWeight: 700, flexShrink: 0 }}>→</span>
                  <span style={{ color: "var(--text-primary)", fontSize: "0.85rem" }}>{insight}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Back Button */}
          <motion.button
            variants={itemVariants}
            whileHover={{ x: -3 }}
            onClick={() => { setResults(null); setSelectedMembers([]); }}
            style={{
              background: "none",
              border: "none",
              color: "var(--accent-primary)",
              fontWeight: 600,
              cursor: "pointer",
              fontSize: "0.85rem",
              padding: 0,
              alignSelf: "flex-start"
            }}
          >
            ← Run New Analysis
          </motion.button>
        </>
      )}

      {/* Disclaimer */}
      <motion.div
        variants={itemVariants}
        className="theme-transition"
        style={{
          padding: "0.85rem 1rem",
          borderRadius: "10px",
          background: "var(--warning-bg)",
          border: "1px solid var(--warning-border)",
        }}
      >
        <p style={{ fontSize: "0.75rem", color: "var(--warning)", margin: 0 }}>
          <strong>Disclaimer:</strong> This AI analysis is for informational purposes only and should not replace professional medical advice.
        </p>
      </motion.div>
    </motion.div>
  );
}
