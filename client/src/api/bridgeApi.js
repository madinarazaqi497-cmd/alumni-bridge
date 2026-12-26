// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// All calls to the Express API live here.
const TOKEN_KEY = "bridge-token";

export const session = {
  get: () => localStorage.getItem(TOKEN_KEY),
  save: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

async function call(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = session.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new Error("Cannot reach the server");
  }
  if (res.status === 204) return null;

  // if the server is down, the Vite proxy answers without JSON
  const data = await res.json().catch(() => ({ error: "Cannot reach the server" }));
  if (!res.ok) {
    const error = new Error(data.error || "Request failed");
    error.status = res.status;
    throw error;
  }
  return data;
}

export const bridgeApi = {
  register: (body) => call("/auth/register", { method: "POST", body }),
  login: (body) => call("/auth/login", { method: "POST", body }),
  me: () => call("/auth/me"),

  pulse: () => call("/pulse"),

  listAlumni: (params = {}) => call(`/alumni?${new URLSearchParams(params)}`),
  getAlumnus: (id) => call(`/alumni/${id}`),
  createProfile: (body) => call("/alumni", { method: "POST", body }),
  updateProfile: (id, body) => call(`/alumni/${id}`, { method: "PUT", body }),
  deleteProfile: (id) => call(`/alumni/${id}`, { method: "DELETE" }),

  listAsks: (params = {}) => call(`/asks?${new URLSearchParams(params)}`),
  sendAsk: (body) => call("/asks", { method: "POST", body }),
  editAsk: (id, body) => call(`/asks/${id}`, { method: "PUT", body }),
  moveAsk: (id, stage, reply) => call(`/asks/${id}/stage`, { method: "PATCH", body: { stage, reply } }),
  withdrawAsk: (id) => call(`/asks/${id}`, { method: "DELETE" })
};
