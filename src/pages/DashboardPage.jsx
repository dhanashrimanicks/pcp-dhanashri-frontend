import { useEffect, useState } from "react";
import { useAppContext, ACTIONS } from "../context/AppContext";
import {
  getPlacementAnalytics,
  getDepartmentAnalytics,
  getCompanyAnalytics,
} from "../services/api";

function DashboardPage() {
  const { state, dispatch } = useAppContext();
  const [deptStats, setDeptStats] = useState([]);
  const [companyStats, setCompanyStats] = useState([]);
  const [recentInterviews, setRecentInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [placRes, deptRes, compRes] = await Promise.all([
          getPlacementAnalytics(),
          getDepartmentAnalytics(),
          getCompanyAnalytics(),
        ]);

        dispatch({ type: ACTIONS.SET_ANALYTICS, payload: placRes.data.data });
        setDeptStats(deptRes.data.data || []);
        setCompanyStats(compRes.data.data || []);
        setRecentInterviews(state.interviews.slice(0, 5));
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const analytics = state.analytics || {};

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="page">
      <h2>📊 Placement Dashboard</h2>

      {/* ─── Analytics Cards ─── */}
      <div
        className="analytics-grid"
        data-testid="analytics-container"
      >
        <div className="stat-card" data-testid="total-students-card">
          <h3>Total Students</h3>
          <p className="stat-number">{analytics.totalStudents ?? state.students.length}</p>
        </div>

        <div className="stat-card" data-testid="total-companies-card">
          <h3>Total Companies</h3>
          <p className="stat-number">{analytics.totalCompanies ?? state.companies.length}</p>
        </div>

        <div className="stat-card" data-testid="total-drives-card">
          <h3>Total Drives</h3>
          <p className="stat-number">{analytics.totalDrives ?? state.drives.length}</p>
        </div>

        <div className="stat-card" data-testid="total-applications-card">
          <h3>Total Applications</h3>
          <p className="stat-number">{analytics.totalApplications ?? 0}</p>
        </div>

        <div className="stat-card highlight">
          <h3>Shortlisted</h3>
          <p className="stat-number">{analytics.shortlistedCount ?? 0}</p>
        </div>

        <div className="stat-card success">
          <h3>Selected</h3>
          <p className="stat-number">{analytics.selectedCount ?? 0}</p>
        </div>

        <div className="stat-card danger">
          <h3>Rejected</h3>
          <p className="stat-number">{analytics.rejectedCount ?? 0}</p>
        </div>
      </div>

      {/* ─── Placement Analytics Chart ─── */}
      <div className="chart-section" data-testid="placement-chart">
        <h3>Department-wise Placement</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Department</th>
              <th>Total Students</th>
              <th>Placed</th>
              <th>Placement %</th>
            </tr>
          </thead>
          <tbody>
            {deptStats.map((d) => (
              <tr key={d.department}>
                <td>{d.department}</td>
                <td>{d.totalStudents}</td>
                <td>{d.placedStudents}</td>
                <td>{d.placementPercentage}%</td>
              </tr>
            ))}
            {deptStats.length === 0 && (
              <tr>
                <td colSpan="4">No data — run POST /sync first</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ─── Recent Interviews ─── */}
      <div className="recent-section" data-testid="recent-interviews">
        <h3>Recent Interviews</h3>
        {recentInterviews.length === 0 ? (
          <p className="empty-text">No interviews scheduled yet</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Round</th>
                <th>Scheduled At</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {recentInterviews.map((i) => (
                <tr key={i._id}>
                  <td>Round {i.round}</td>
                  <td>{new Date(i.scheduledAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${i.result}`}>{i.result}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ─── Company Analytics ─── */}
      {companyStats.length > 0 && (
        <div className="chart-section">
          <h3>Company-wise Analytics</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Selected Students</th>
                <th>Highest Package (LPA)</th>
                <th>Drive Count</th>
              </tr>
            </thead>
            <tbody>
              {companyStats.map((c) => (
                <tr key={c.company}>
                  <td>{c.company}</td>
                  <td>{c.selectedStudents}</td>
                  <td>{c.highestPackage ?? "N/A"}</td>
                  <td>{c.driveParticipationCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
