import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAppContext, ACTIONS } from "../context/AppContext";
import { registerUser } from "../services/api";

function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("placement_officer");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { dispatch } = useAppContext();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await registerUser({ username, email, password, role });
      const { token, user } = res.data.data; // Note: Our backend /register doesn't return a token right now, it just registers.
      
      // Wait, let's just alert success and redirect to login, because standard flow usually requires login after registration if token isn't provided.
      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>🎓 Create Account</h1>
          <p>Join the Placement Recruitment System</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="form-select"
            >
              <option value="placement_officer">Placement Officer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {error && <div className="error-msg">{error}</div>}

          <button type="submit" disabled={loading} className="btn-primary" style={{ marginBottom: "1rem" }}>
            {loading ? "Registering..." : "Register"}
          </button>
          
          <div style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--text-muted)" }}>
            Already have an account? <Link to="/login" style={{ color: "var(--primary)", textDecoration: "none" }}>Login here</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RegisterPage;
