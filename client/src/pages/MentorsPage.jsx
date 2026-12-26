// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Mentor directory with search + filters → GET /api/alumni
import { useEffect, useState } from "react";
import { bridgeApi } from "../api/bridgeApi.js";
import MentorTile from "../components/MentorTile.jsx";

const FIELDS = ["backend", "frontend", "design", "career", "interviews", "leadership", "data"];

export default function MentorsPage() {
  const [alumni, setAlumni] = useState([]);
  const [search, setSearch] = useState("");
  const [field, setField] = useState("");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (field) params.field = field;
    if (onlyOpen) params.available = "true";

    setLoading(true);
    // small delay so we don't call the API on every keystroke
    const timer = setTimeout(() => {
      bridgeApi
        .listAlumni(params)
        .then((data) => { setAlumni(data); setError(""); })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [search, field, onlyOpen]);

  return (
    <section>
      <h1>Find a mentor</h1>
      <div className="filter-bar">
        <input
          placeholder="Search name, company, role…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={field} onChange={(e) => setField(e.target.value)}>
          <option value="">All fields</option>
          {FIELDS.map((f) => <option key={f}>{f}</option>)}
        </select>
        <label className="check">
          <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />
          Open slots only
        </label>
      </div>

      {error && <p className="alert">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : error ? null : alumni.length === 0 ? (
        <p className="empty">No alumni match these filters.</p>
      ) : (
        <div className="mentor-grid">
          {alumni.map((a) => <MentorTile key={a.id} alumnus={a} />)}
        </div>
      )}
    </section>
  );
}
