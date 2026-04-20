import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "./Navbar";
import { authAPI } from "./api/api";

const Signup = ({ goLogin, goHome, onSuccess }) => {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await authAPI.register(formData);
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        goLogin();
      }, 1500);
    } catch (err) {
      const msg = err.response?.data?.msg || "Registration failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    height: "48px",
    borderRadius: "12px",
    border: "1px solid var(--input-border)",
    padding: "0 1rem",
    background: "var(--input-bg)",
    color: "var(--text-primary)",
    fontSize: "0.95rem",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    boxSizing: "border-box",
  };

  return (
    <div
      className="theme-transition"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg-secondary)",
        padding: "1rem",
        position: "relative",
      }}
    >
      <div style={{ position: "absolute", top: "1.5rem", right: "1.5rem" }}>
        <ThemeToggle />
      </div>

      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        onSubmit={handleSubmit}
        className="glass"
        style={{
          width: "100%",
          maxWidth: "440px",
          borderRadius: "20px",
          padding: "2.5rem",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid var(--border-primary)",
        }}
      >
        <button
          type="button"
          onClick={goHome}
          style={{
            fontSize: "0.85rem",
            color: "var(--text-tertiary)",
            background: "none",
            border: "none",
            cursor: "pointer",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "0.25rem",
          }}
        >
          ← Back to Home
        </button>

        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ 
            width: "56px", height: "56px", borderRadius: "14px", margin: "0 auto 1.5rem",
            background: "var(--accent-gradient)", display: "flex", 
            alignItems: "center", justifyContent: "center", color: "white" 
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <h1
            style={{
              fontSize: "1.75rem",
              fontWeight: 800,
              color: "var(--text-primary)",
              letterSpacing: "-0.02em",
            }}
          >
            Create Account
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "0.25rem" }}>
            Start securing your health data today
          </p>
        </div>

        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, height: 0, scale: 0.95 }}
              animate={{ opacity: 1, height: "auto", scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.95 }}
              style={{ overflow: "hidden", marginBottom: "1.25rem" }}
            >
              <div
                style={{
                  padding: "0.75rem 1rem",
                  borderRadius: "10px",
                  background: "var(--success-bg)",
                  border: "1px solid var(--success-border)",
                  color: "var(--success)",
                  fontSize: "0.85rem",
                }}
              >
                ✅ Account created! Redirecting to login...
              </div>
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, scale: 0.95 }}
              animate={{ opacity: 1, height: "auto", scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.95 }}
              style={{ overflow: "hidden", marginBottom: "1.25rem" }}
            >
              <div
                style={{
                  padding: "0.75rem 1rem",
                  borderRadius: "10px",
                  background: "var(--danger-bg)",
                  border: "1px solid var(--danger-border)",
                  color: "var(--danger)",
                  fontSize: "0.85rem",
                }}
              >
                {error}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.5rem" }}>
            Full Name
          </label>
          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
            required
            style={inputStyle}
            onFocus={(e) => {
              e.target.style.borderColor = "var(--accent-primary)";
              e.target.style.boxShadow = `0 0 0 3px var(--input-focus-ring)`;
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "var(--input-border)";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.5rem" }}>
            Email
          </label>
          <input
            type="email"
            name="email"
            placeholder="email@example.com"
            value={formData.email}
            onChange={handleChange}
            required
            style={inputStyle}
            onFocus={(e) => {
              e.target.style.borderColor = "var(--accent-primary)";
              e.target.style.boxShadow = `0 0 0 3px var(--input-focus-ring)`;
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "var(--input-border)";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>

        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.5rem" }}>
            Password
          </label>
          <input
            type="password"
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required
            style={inputStyle}
            onFocus={(e) => {
              e.target.style.borderColor = "var(--accent-primary)";
              e.target.style.boxShadow = `0 0 0 3px var(--input-focus-ring)`;
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "var(--input-border)";
              e.target.style.boxShadow = "none";
            }}
          />
        </div>

        <motion.button
          whileHover={{ scale: (loading || success) ? 1 : 1.02 }}
          whileTap={{ scale: (loading || success) ? 1 : 0.98 }}
          type="submit"
          disabled={loading || success}
          style={{
            width: "100%",
            height: "48px",
            borderRadius: "12px",
            background: (loading || success) ? "var(--text-tertiary)" : "var(--accent-primary)",
            color: "#ffffff",
            fontSize: "0.95rem",
            fontWeight: 600,
            border: "none",
            cursor: (loading || success) ? "not-allowed" : "pointer",
            transition: "background 0.2s, box-shadow 0.2s",
            boxShadow: (loading || success) ? "none" : "0 8px 16px -4px rgba(99, 102, 241, 0.4)",
          }}
        >
          {loading ? "Creating Account..." : success ? "✓ Created!" : "Create Account"}
        </motion.button>

        <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--text-secondary)", marginTop: "1.5rem" }}>
          Already have an account?{" "}
          <span
            onClick={goLogin}
            style={{
              color: "var(--accent-primary)",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Sign In
          </span>
        </p>
      </motion.form>
    </div>
  );
};

export default Signup;
