import { useEffect, useState } from "react";
import { useAppContext, ACTIONS } from "../context/AppContext";
import { getStudents } from "../services/api";

function StudentsPage() {
  const { state, dispatch } = useAppContext();
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [cgpaMin, setCgpaMin] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (deptFilter) params.department = deptFilter;
      if (statusFilter) params.status = statusFilter;
      if (cgpaMin) params.cgpaMin = cgpaMin;

      const res = await getStudents(params);
      dispatch({ type: ACTIONS.SET_STUDENTS, payload: res.data.data || [] });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [deptFilter, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStudents();
  };

  const students = state.students;

  return (
    <div className="page">
      <h2>👩‍🎓 Students</h2>

      {/* ─── Filters ─── */}
      <div className="filter-bar">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="student-search"
            className="form-input"
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          data-testid="student-filter"
          className="form-select"
        >
          <option value="">All Departments</option>
          <option value="CSE">CSE</option>
          <option value="ECE">ECE</option>
          <option value="IT">IT</option>
          <option value="MECH">MECH</option>
          <option value="CIVIL">CIVIL</option>
          <option value="EEE">EEE</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-select"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="placed">Placed</option>
          <option value="inactive">Inactive</option>
        </select>

        <input
          type="number"
          placeholder="Min CGPA"
          value={cgpaMin}
          onChange={(e) => setCgpaMin(e.target.value)}
          className="form-input small"
          min="0"
          max="10"
          step="0.1"
        />
      </div>

      {/* ─── Table ─── */}
      {loading ? (
        <div className="loading">Loading students...</div>
      ) : (
        <table className="data-table" data-testid="student-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>CGPA</th>
              <th>Grad Year</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id} data-testid="student-row">
                <td>{s.studentId}</td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.department}</td>
                <td>{s.cgpa}</td>
                <td>{s.graduationYear || "—"}</td>
                <td>
                  <span className={`badge ${s.status}`}>{s.status}</span>
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td colSpan="7" className="empty-text">
                  No students found. Run POST /sync to load data.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default StudentsPage;
