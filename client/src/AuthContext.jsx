// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Keeps the logged-in user in one place, so every page can read it with useAuth()
import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { bridgeApi, session } from "./api/bridgeApi.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(session.get()));

  // after a page refresh: ask the server who this token belongs to
  useEffect(() => {
    if (!session.get()) return;
    bridgeApi
      .me()
      .then(setUser)
      .catch((e) => { if (e.status === 401) session.clear(); })
      .finally(() => setChecking(false));
  }, []);

  function signIn({ token, user }) {
    session.save(token);
    setUser(user);
  }
  function signOut() {
    session.clear();
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, checking, signIn, signOut }}>{children}</AuthContext.Provider>;
}

// Wraps pages that need a login (and sometimes a role). The server checks this again.
export function Protected({ role, children }) {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) return <p className="muted">Loading…</p>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (role && user.role !== role) return <p className="empty">This page is only for a user with role “{role}”.</p>;
  return children;
}
