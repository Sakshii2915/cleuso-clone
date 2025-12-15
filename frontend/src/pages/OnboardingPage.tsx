import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";

export const OnboardingPage = () => {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { loginWithResponse } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        const resp = await api.signup(email, password, workspaceName);
        loginWithResponse(resp);
      } else {
        const resp = await api.login(email, password);
        loginWithResponse(resp);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <h1 className="title">Clueso Clone</h1>
        <p className="subtitle">
          Turn product feedback into structured insights. Start by creating your workspace.
        </p>

        <div className="toggle">
          <button
            className={mode === "signup" ? "toggle-btn active" : "toggle-btn"}
            onClick={() => setMode("signup")}
          >
            Sign up
          </button>
          <button
            className={mode === "login" ? "toggle-btn active" : "toggle-btn"}
            onClick={() => setMode("login")}
          >
            Log in
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {mode === "signup" && (
            <label className="field">
              <span>Workspace name</span>
              <input
                type="text"
                placeholder="Acme Product"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                required
              />
            </label>
          )}
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading
              ? "Please wait…"
              : mode === "signup"
              ? "Create workspace"
              : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
};


