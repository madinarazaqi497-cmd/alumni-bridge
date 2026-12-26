// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Login and register in one form → POST /api/auth/login, POST /api/auth/register
import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { bridgeApi } from "../api/bridgeApi.js";
import { useAuth } from "../AuthContext.jsx";

export default function LoginPage() {
  const { user, signIn } = useAuth();
  const from = useLocation().state?.from || "/mentors";
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const { fullName, email, password, role } = form;
      signIn(isNew
        ? await bridgeApi.register({ fullName, email, password, role })
        : await bridgeApi.login({ email, password }));
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  if (user) return <Navigate to={from} replace />;

  return (
    <section className="narrow">
      <h1>{isNew ? "Create an account" : "Log in"}</h1>
      <form className="panel-form" onSubmit={submit}>
        {isNew && (
          <>
            <label>Full name<input value={form.fullName} onChange={update("fullName")} required /></label>
            <label>I am a
              <select value={form.role} onChange={update("role")}>
                <option value="student">Student</option>
                <option value="alumnus">Alumnus (mentor)</option>
              </select>
            </label>
          </>
        )}
        <label>Email<input type="email" value={form.email} onChange={update("email")} required /></label>
        <label>{isNew ? "Password (min 8 characters)" : "Password"}
          <input type="password" value={form.password} onChange={update("password")} required />
        </label>
        {error && <p className="alert">{error}</p>}
        <button className="btn btn-ember" disabled={sending}>
          {sending ? "Please wait…" : isNew ? "Register" : "Log in"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => { setIsNew(!isNew); setError(""); }}>
          {isNew ? "I already have an account" : "Create a new account"}
        </button>
      </form>
    </section>
  );
}
