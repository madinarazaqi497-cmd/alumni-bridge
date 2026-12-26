// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Home: summary numbers from GET /api/pulse
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { bridgeApi } from "../api/bridgeApi.js";

export default function PulsePage() {
  const [pulse, setPulse] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    bridgeApi.pulse().then(setPulse).catch((e) => setError(e.message));
  }, []);

  return (
    <section>
      <div className="hero">
        <p className="eyebrow">Niche 14 · Alumni mentorship requests</p>
        <h1>Ask a graduate who has been there.</h1>
        <p>Students send mentorship requests to Satbayev alumni. Alumni accept, decline, or mark them complete.</p>
        <Link to="/mentors" className="btn btn-ember">Browse mentors</Link>
      </div>

      {error && <p className="alert">{error}</p>}
      {!pulse && !error && <p className="muted">Loading…</p>}
      {pulse && (
        <div className="pulse-grid">
          <Stat label="Mentors" value={pulse.mentors} />
          <Stat label="Open slots" value={pulse.openSlots} />
          <Stat label="Requests" value={pulse.totalAsks} />
          <Stat label="Pending" value={pulse.pending} />
          <Stat label="Accepted" value={pulse.accepted} />
          <Stat label="Completed" value={pulse.completed} />
        </div>
      )}
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="muted">{label}</span>
    </div>
  );
}
