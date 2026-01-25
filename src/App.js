import { useState } from "react";
import Home from "./Home";
import Login from "./Login";
import Signup from "./Signup";
import DashboardHome from "./Dashboard/DashboardHome";

function App() {
  const [page, setPage] = useState("home");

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
        />
      )}

      {page === "dashboard" && <DashboardHome goHome={() => setPage("home")} />}
    </>
  );
}

export default App;
