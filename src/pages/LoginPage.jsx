import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAppContext, ACTIONS } from "../context/AppContext";
import { loginUser } from "../services/api";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { dispatch } = useAppContext();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await loginUser({ email, password });
      const { token, user } = res.data.data;

      // Persist to localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Update global state
      dispatch({ type: ACTIONS.SET_AUTH, payload: { token, user } });

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>🎓 Placement Recruitment System</h1>
          <p>SET A — Final Assessment</p>
        </div>

        <form
          onSubmit={handleSubmit}
          data-testid="login-form"
          className="login-form"
        >
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              data-testid="email-input"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              data-testid="password-input"
              className="form-input"
            />
          </div>

          {error && <div className="error-msg">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            data-testid="login-btn"
            className="btn-primary"
            style={{ marginBottom: "1rem" }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <div style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--text-muted)" }}>
            Don't have an account? <Link to="/register" style={{ color: "var(--primary)", textDecoration: "none" }}>Register here</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
