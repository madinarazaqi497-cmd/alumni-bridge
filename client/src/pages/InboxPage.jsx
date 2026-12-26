// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// My requests, filtered by stage
// → GET /api/asks, PUT /api/asks/:id, PATCH /api/asks/:id/stage, DELETE /api/asks/:id
import { useCallback, useEffect, useState } from "react";
import { bridgeApi } from "../api/bridgeApi.js";
import { useAuth } from "../AuthContext.jsx";
import AskCard from "../components/AskCard.jsx";

const STAGES = ["", "pending", "accepted", "completed", "declined"];

export default function InboxPage() {
  const { user } = useAuth();
  const [asks, setAsks] = useState(null); // null = still loading
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(
    () => bridgeApi.listAsks(stage ? { stage } : {}).then(setAsks).catch((e) => setError(e.message)),
    [stage]
  );
  useEffect(() => { load(); }, [load]);

  // run an API action, then reload the list; returns true if it worked
  async function run(action) {
    try {
      await action();
      setError("");
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  const move = (ask, next, reply) => run(() => bridgeApi.moveAsk(ask.id, next, reply));
  const edit = (ask, form) => run(() => bridgeApi.editAsk(ask.id, form));
  const withdraw = (ask) => confirm("Withdraw this request?") && run(() => bridgeApi.withdrawAsk(ask.id));

  return (
    <section>
      <h1>{user.role === "alumnus" ? "Requests to me" : "My requests"}</h1>
      <div className="stage-tabs">
        {STAGES.map((s) => (
          <button key={s || "all"} className={stage === s ? "tab active" : "tab"} onClick={() => setStage(s)}>
            {s || "all"}
          </button>
        ))}
      </div>

      {error && <p className="alert">{error}</p>}
      {!asks && !error && <p className="muted">Loading…</p>}
      {asks?.length === 0 && <p className="empty">No requests here yet.</p>}
      <ul className="ask-list">
        {asks?.map((k) => (
          <AskCard key={k.id} ask={k} role={user.role} onMove={move} onEdit={edit} onWithdraw={withdraw} />
        ))}
      </ul>
    </section>
  );
}
