import { useTheme } from "../../ThemeContext";
import { useAppStore } from "../../store/appStore";
import { motion } from "framer-motion";

const ThemeToggleSmall = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleTheme}
      style={{
        width: "36px",
        height: "36px",
        borderRadius: "10px",
        background: "var(--bg-tertiary)",
        color: "var(--text-primary)",
        border: "none",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "dark" ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      )}
    </motion.button>
  );
};

const UserMenu = ({ onLogout }) => {
  const { user } = useAppStore();
  const initial = user?.name?.[0]?.toUpperCase() || "U";

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
    >
      <ThemeToggleSmall />
      <div
        style={{
          width: "36px",
          height: "36px",
          borderRadius: "10px",
          background: "var(--accent-gradient)",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          fontSize: "0.85rem",
        }}
      >
        {initial}
      </div>
      {user?.name && (
        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>
          {user.name}
        </span>
      )}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onLogout}
        style={{
          padding: "0.5rem 1rem",
          borderRadius: "10px",
          background: "var(--bg-tertiary)",
          color: "var(--text-primary)",
          fontSize: "0.8rem",
          fontWeight: 600,
          border: "1px solid var(--border-primary)",
          cursor: "pointer",
        }}
      >
        Logout
      </motion.button>
    </motion.div>
  );
};

export default UserMenu;
