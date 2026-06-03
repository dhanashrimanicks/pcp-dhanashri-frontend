import { useEffect, useState } from "react";
import { useAppContext, ACTIONS } from "../context/AppContext";
import { getDrives, createDrive, updateDrive, deleteDrive, getCompanies } from "../services/api";

function DrivesPage() {
  const { state, dispatch } = useAppContext();
  const [statusFilter, setStatusFilter] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    company: "", title: "", mode: "offline", location: "", rounds: 1, status: "open",
  });
  const [loading, setLoading] = useState(false);

  const isAdmin = state.user?.role === "admin";
  const isOfficer = state.user?.role === "placement_officer";
  const canManage = isAdmin || isOfficer;

  const fetchDrives = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (companyFilter) params.company = companyFilter;
      if (search) params.search = search;

      const res = await getDrives(params);
      dispatch({ type: ACTIONS.SET_DRIVES, payload: res.data.data || [] });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchDrives();
    if (!state.companies.length) {
      getCompanies().then((r) =>
        dispatch({ type: ACTIONS.SET_COMPANIES, payload: r.data.data || [] })
      );
    }
  }, [statusFilter, companyFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await createDrive(form);
      dispatch({ type: ACTIONS.ADD_DRIVE, payload: res.data.data });
      setShowForm(false);
      setForm({ company: "", title: "", mode: "offline", location: "", rounds: 1, status: "open" });
    } catch (err) { alert(err.response?.data?.message || "Error creating drive"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this drive?")) return;
    try {
      await deleteDrive(id);
      dispatch({ type: ACTIONS.DELETE_DRIVE, payload: id });
    } catch (err) { alert(err.response?.data?.message || "Error"); }
  };

  const ITEMS_PER_PAGE = 10;
  const drives = state.drives;
  const paged = drives.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const totalPages = Math.ceil(drives.length / ITEMS_PER_PAGE);

  return (
    <div className="page">
      <div className="page-header">
        <h2>🚀 Placement Drives</h2>
        {canManage && (
          <button
            className="btn-primary"
            data-testid="create-drive-btn"
            onClick={() => setShowForm(!showForm)}
          >
            + Create Drive
          </button>
        )}
      </div>

      {/* ─── Create Form ─── */}
      {showForm && canManage && (
        <form onSubmit={handleCreate} className="card-form">
          <h3>New Drive</h3>
          <select
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            required className="form-input"
          >
            <option value="">Select Company</option>
            {state.companies.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <input placeholder="Drive Title" value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })} required className="form-input" />
          <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className="form-input">
            <option value="offline">Offline</option>
            <option value="online">Online</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <input placeholder="Location" value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })} className="form-input" />
          <input type="number" placeholder="Rounds" value={form.rounds} min="1"
            onChange={(e) => setForm({ ...form, rounds: parseInt(e.target.value) })} className="form-input" />
          <div className="form-actions">
            <button type="submit" className="btn-primary">Create</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {/* ─── Filters ─── */}
      <div className="filter-bar">
        <input
          placeholder="Search drives..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchDrives()}
          data-testid="drive-search"
          className="form-input"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select">
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="completed">Completed</option>
        </select>
        <input placeholder="Filter by company..." value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchDrives()} className="form-input" />
      </div>

      {/* ─── Drive List ─── */}
      {loading ? <div className="loading">Loading...</div> : (
        <div className="drive-grid" data-testid="drive-list">
          {paged.map((d) => (
            <div key={d._id} className="drive-card">
              <div className="drive-title">{d.title}</div>
              <div className="drive-company">{d.company?.name}</div>
              <div className="drive-meta">
                <span>{d.mode}</span> · <span>{d.location}</span> · <span>{d.rounds} rounds</span>
              </div>
              <div className="drive-package">
                Min CGPA: {d.company?.minimumCgpa} · Package: {d.company?.package} LPA
              </div>
              <span className={`badge ${d.status}`}>{d.status}</span>
              <div className="drive-actions">
                {d.status === "open" && (
                  <button className="btn-apply" data-testid="apply-btn">Apply</button>
                )}
                {canManage && (
                  <button className="btn-danger" onClick={() => handleDelete(d._id)}>Delete</button>
                )}
              </div>
            </div>
          ))}
          {paged.length === 0 && (
            <div className="empty-text">No drives found.</div>
          )}
        </div>
      )}

      {/* ─── Pagination ─── */}
      <div className="pagination">
        <button
          data-testid="pagination-prev"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="btn-secondary"
        >
          ← Prev
        </button>
        <span>Page {page} of {Math.max(1, totalPages)}</span>
        <button
          data-testid="pagination-next"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages}
          className="btn-secondary"
        >
          Next →
        </button>
      </div>
    </div>
  );
}

export default DrivesPage;
