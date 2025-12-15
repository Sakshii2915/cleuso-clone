import { Routes, Route, Navigate } from "react-router-dom";
import { OnboardingPage } from "./pages/OnboardingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { useAuth } from "./AuthContext";
import { LandingPage } from "./pages/LandingPage";

export const App = () => {
  const { user, loading } = useAuth();
  const isAuthenticated = !!user;

  if (loading) {
    return <div style={{ padding: "2rem", color: "#e5e7eb" }}>Loading workspace…</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route
        path="/dashboard"
        element={isAuthenticated ? <DashboardPage /> : <Navigate to="/onboarding" replace />}
      />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};


