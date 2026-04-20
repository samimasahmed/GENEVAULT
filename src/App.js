import { useState, useEffect } from "react";
import { ThemeProvider } from "./ThemeContext";
import Home from "./Home";
import Login from "./Login";
import Signup from "./Signup";
import DashboardHome from "./Dashboard/DashboardHome";
import { useAppStore } from "./store/appStore";
import { authAPI } from "./api/api";

function AppContent() {
  const { user, isAuthenticated, setAuth, clearAuth } = useAppStore();
  const [page, setPage] = useState("home");
  const [loading, setLoading] = useState(true);

  // On mount: try to validate session via cookie (no localStorage needed)
  useEffect(() => {
    authAPI.getMe()
      .then((res) => {
        setAuth(res.data);
        setPage("dashboard");
      })
      .catch(() => {
        // No valid cookie — stay on home
        setPage("home");
      })
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg-primary)",
        color: "var(--text-primary)",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
          </div>
          <div style={{ fontSize: "1.25rem", fontWeight: 600 }}>Loading GeneVault...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      {page === "home" && <Home goLogin={() => setPage("login")} />}

      {page === "login" && (
        <Login
          goSignup={() => setPage("signup")}
          goHome={() => setPage("home")}
          onSuccess={() => setPage("dashboard")}
        />
      )}

      {page === "signup" && (
        <Signup
          goLogin={() => setPage("login")}
          goHome={() => setPage("home")}
          onSuccess={() => setPage("login")}
        />
      )}

      {page === "dashboard" && (
        <DashboardHome goHome={() => {
          clearAuth();
          setPage("home");
        }} />
      )}
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
