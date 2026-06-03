import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAppContext, ACTIONS } from "../context/AppContext";

function AppLayout() {
  const { state, dispatch } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    dispatch({ type: ACTIONS.LOGOUT });
    navigate("/login");
  };

  const isActive = (path) =>
    location.pathname === path ? "nav-link active" : "nav-link";

  const isAdmin = state.user?.role === "admin";
  const isOfficer = state.user?.role === "placement_officer";
  const canManage = isAdmin || isOfficer;

  return (
    <div className="app-layout">
      {/* ─── Navbar ─── */}
      <nav className="navbar" data-testid="navbar">
        <div className="nav-brand">
          <span>🎓 Placement System</span>
          <span className="role-badge">{state.user?.role}</span>
        </div>

        <div className="nav-links">
          <Link className={isActive("/dashboard")} to="/dashboard" data-testid="dashboard-link">
            Dashboard
          </Link>
          <Link className={isActive("/students")} to="/students" data-testid="students-link">
            Students
          </Link>
          <Link className={isActive("/companies")} to="/companies" data-testid="companies-link">
            Companies
          </Link>
          <Link className={isActive("/drives")} to="/drives" data-testid="drives-link">
            Drives
          </Link>
          <Link className={isActive("/applications")} to="/applications" data-testid="applications-link">
            Applications
          </Link>
          {canManage && (
            <Link className={isActive("/interviews")} to="/interviews">
              Interviews
            </Link>
          )}
          <Link className={isActive("/profile")} to="/profile">
            Profile
          </Link>
        </div>

        <div className="nav-user">
          <span>{state.user?.username}</span>
          <button onClick={handleLogout} data-testid="logout-btn" className="btn-logout">
            Logout
          </button>
        </div>
      </nav>

      {/* ─── Page Content ─── */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
