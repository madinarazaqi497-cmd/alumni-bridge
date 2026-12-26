// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Request form for one alumnus → GET /api/alumni/:id, POST /api/asks
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { bridgeApi } from "../api/bridgeApi.js";
import { useAuth } from "../AuthContext.jsx";
import AskFields from "../components/AskFields.jsx";

export default function AskPage() {
  const { alumnusId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [alumnus, setAlumnus] = useState(null);
  const [form, setForm] = useState({ goal: "career-advice", format: "online", message: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    bridgeApi.getAlumnus(alumnusId).then(setAlumnus).catch((e) => setError(e.message));
  }, [alumnusId]);

  async function submit(e) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      await bridgeApi.sendAsk({ ...form, alumnusId: alumnus.id });
      navigate("/inbox");
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  if (!alumnus) return error ? <p className="alert">{error}</p> : <p className="muted">Loading…</p>;

  return (
    <section className="narrow">
      <Link to="/mentors" className="muted">← Back to mentors</Link>
      <h1>Request mentorship</h1>
      <p className="muted">
        To <strong>{alumnus.fullName}</strong>, {alumnus.position} at {alumnus.company} · open slots: {alumnus.openSlots}
      </p>
      <form className="panel-form" onSubmit={submit}>
        <p className="muted">From {user.fullName} ({user.email})</p>
        <AskFields form={form} setForm={setForm} />
        {error && <p className="alert">{error}</p>}
        <button className="btn btn-ember" disabled={sending}>{sending ? "Sending…" : "Send request"}</button>
      </form>
    </section>
  );
}
