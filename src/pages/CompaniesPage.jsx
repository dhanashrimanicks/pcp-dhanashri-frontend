import { useEffect, useState } from "react";
import { useAppContext, ACTIONS } from "../context/AppContext";
import { getCompanies, createCompany } from "../services/api";

function CompaniesPage() {
  const { state, dispatch } = useAppContext();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    package: "",
    minimumCgpa: "",
    status: "active",
  });

  const isAdmin = state.user?.role === "admin";
  const isOfficer = state.user?.role === "placement_officer";
  const canManage = isAdmin || isOfficer;

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const params = search ? { search } : {};
      const res = await getCompanies(params);
      dispatch({ type: ACTIONS.SET_COMPANIES, payload: res.data.data || [] });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCompanies();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await createCompany({
        ...form,
        package: parseFloat(form.package) || 0,
        minimumCgpa: parseFloat(form.minimumCgpa) || 0,
      });
      dispatch({ type: ACTIONS.ADD_COMPANY, payload: res.data.data });
      setShowForm(false);
      setForm({ name: "", package: "", minimumCgpa: "", status: "active" });
    } catch (err) {
      alert(err.response?.data?.message || "Error creating company");
    }
  };

  const companies = state.companies;

  return (
    <div className="page">
      <div className="page-header">
        <h2>🏢 Companies</h2>
        {canManage && (
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            + Add Company
          </button>
        )}
      </div>

      {/* ─── Create Form ─── */}
      {showForm && canManage && (
        <form onSubmit={handleCreate} className="card-form">
          <h3>New Company</h3>
          <input
            placeholder="Company Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            className="form-input"
          />
          <input
            type="number"
            placeholder="Package (LPA)"
            value={form.package}
            onChange={(e) => setForm({ ...form, package: e.target.value })}
            step="0.1"
            className="form-input"
          />
          <input
            type="number"
            placeholder="Minimum CGPA"
            value={form.minimumCgpa}
            onChange={(e) => setForm({ ...form, minimumCgpa: e.target.value })}
            step="0.1"
            min="0"
            max="10"
            className="form-input"
          />
          <div className="form-actions">
            <button type="submit" className="btn-primary">Create</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* ─── Filters ─── */}
      <div className="filter-bar">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      {/* ─── Table ─── */}
      {loading ? (
        <div className="loading">Loading companies...</div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Company ID</th>
              <th>Name</th>
              <th>Package (LPA)</th>
              <th>Min CGPA</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c) => (
              <tr key={c._id}>
                <td>{c.companyId || "—"}</td>
                <td>{c.name}</td>
                <td>{c.package ? `${c.package} LPA` : "—"}</td>
                <td>{c.minimumCgpa}</td>
                <td>
                  <span className={`badge ${c.status}`}>{c.status}</span>
                </td>
              </tr>
            ))}
            {companies.length === 0 && (
              <tr>
                <td colSpan="5" className="empty-text">
                  No companies found. Run POST /sync to load data.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default CompaniesPage;
