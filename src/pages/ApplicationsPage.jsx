import { useEffect, useState } from "react";
import { useAppContext, ACTIONS } from "../context/AppContext";
import { getApplications, updateApplication } from "../services/api";

function ApplicationsPage() {
  const { state, dispatch } = useAppContext();
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const isAdmin = state.user?.role === "admin";
  const isOfficer = state.user?.role === "placement_officer";
  const canManage = isAdmin || isOfficer;

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      // Fetching all for simplicity, can add pagination here if needed by Q14

      const res = await getApplications(params);
      dispatch({ type: ACTIONS.SET_APPLICATIONS, payload: res.data.data.applications || [] });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchApplications();
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const res = await updateApplication(id, { status: newStatus });
      dispatch({ type: ACTIONS.UPDATE_APPLICATION, payload: res.data.data });
    } catch (err) {
      alert(err.response?.data?.message || "Error updating application");
    }
  };

  const applications = state.applications;

  return (
    <div className="page">
      <h2>📄 Applications</h2>

      {/* ─── Filters ─── */}
      <div className="filter-bar">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search company or student..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          data-testid="application-status-filter"
          className="form-select"
        >
          <option value="">All Status</option>
          <option value="applied">Applied</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="selected">Selected</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
      </div>

      {/* ─── Table ─── */}
      {loading ? (
        <div className="loading">Loading applications...</div>
      ) : (
        <table className="data-table" data-testid="application-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Drive / Company</th>
              <th>Round</th>
              <th>Applied At</th>
              <th>Status</th>
              {canManage && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app._id} data-testid="application-row">
                <td>
                  <div>{app.student?.name}</div>
                  <div className="text-small text-muted">{app.student?.studentId}</div>
                </td>
                <td>
                  <div>{app.drive?.title}</div>
                  <div className="text-small text-muted">{app.drive?.company?.name}</div>
                </td>
                <td>{app.currentRound}</td>
                <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                <td>
                  <span className={`badge ${app.status}`}>{app.status}</span>
                </td>
                {canManage && (
                  <td>
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusUpdate(app._id, e.target.value)}
                      className="form-select small"
                    >
                      <option value="applied">Applied</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="selected">Selected</option>
                      <option value="rejected">Rejected</option>
                      <option value="withdrawn">Withdrawn</option>
                    </select>
                  </td>
                )}
              </tr>
            ))}
            {applications.length === 0 && (
              <tr>
                <td colSpan={canManage ? 6 : 5} className="empty-text">
                  No applications found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ApplicationsPage;
