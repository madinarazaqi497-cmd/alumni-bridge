// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// An alumnus creates, edits or deletes their own mentor profile
// → GET, POST, PUT, DELETE /api/alumni
import { useEffect, useState } from "react";
import { bridgeApi } from "../api/bridgeApi.js";
import { useAuth } from "../AuthContext.jsx";

const FIELDS = ["backend", "frontend", "design", "career", "interviews", "leadership", "data"];
const blank = { gradYear: "", company: "", position: "", about: "", openSlots: 2, fields: [] };

export default function ProfilePage() {
  const { user } = useAuth();
  const [id, setId] = useState(null); // null = no profile yet
  const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    bridgeApi
      .listAlumni()
      .then((list) => {
        const mine = list.find((a) => a.userId === user.id);
        if (mine) {
          setId(mine.id);
          setForm(mine);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user.id]);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function toggleField(f) {
    const fields = form.fields.includes(f) ? form.fields.filter((x) => x !== f) : [...form.fields, f];
    setForm({ ...form, fields });
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const body = {
      gradYear: Number(form.gradYear), openSlots: Number(form.openSlots),
      company: form.company, position: form.position, about: form.about, fields: form.fields
    };
    try {
      const saved = id ? await bridgeApi.updateProfile(id, body) : await bridgeApi.createProfile(body);
      setId(saved.id);
      setNotice("Profile saved.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove() {
    if (!confirm("Delete your mentor profile and all its requests?")) return;
    setError("");
    try {
      await bridgeApi.deleteProfile(id);
      setId(null);
      setForm(blank);
      setNotice("Profile deleted.");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p className="muted">Loading…</p>;

  return (
    <section className="narrow">
      <h1>{id ? "My mentor profile" : "Become a mentor"}</h1>
      <form className="panel-form" onSubmit={submit}>
        <div className="row">
          <label>Graduation year<input type="number" value={form.gradYear} onChange={update("gradYear")} required /></label>
          <label>Open slots<input type="number" min="0" max="10" value={form.openSlots} onChange={update("openSlots")} required /></label>
        </div>
        <div className="row">
          <label>Company<input value={form.company} onChange={update("company")} required /></label>
          <label>Position<input value={form.position} onChange={update("position")} required /></label>
        </div>
        <fieldset>
          <legend>I can help with</legend>
          <div className="chips">
            {FIELDS.map((f) => (
              <button
                type="button"
                key={f}
                className={form.fields.includes(f) ? "chip chip-on" : "chip"}
                onClick={() => toggleField(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </fieldset>
        <label>About you<textarea rows="3" value={form.about} onChange={update("about")} /></label>
        {error && <p className="alert">{error}</p>}
        {notice && <p className="notice">{notice}</p>}
        <button className="btn btn-ember">{id ? "Save changes" : "Create profile"}</button>
        {id && <button type="button" className="btn btn-ghost" onClick={remove}>Delete profile</button>}
      </form>
    </section>
  );
}
