// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// One request. Students can edit/withdraw it, mentors can move it to the next stage.
import { useState } from "react";
import StagePill from "./StagePill.jsx";
import AskFields, { GOALS, FORMATS } from "./AskFields.jsx";

// Buttons for each stage (the server checks the same rules in STAGE_FLOW)
const NEXT = {
  pending: [["accepted", "Accept"], ["declined", "Decline"]],
  accepted: [["completed", "Mark completed"], ["declined", "Cancel"]],
  declined: [],
  completed: []
};

export default function AskCard({ ask, role, onMove, onEdit, onWithdraw }) {
  const [draft, setDraft] = useState(null); // not null = edit mode
  const [reply, setReply] = useState("");
  const isMentor = role === "alumnus";
  const pending = ask.stage === "pending";

  async function save(e) {
    e.preventDefault();
    if (await onEdit(ask, draft)) setDraft(null);
  }
  async function move(next) {
    if (await onMove(ask, next, reply)) setReply("");
  }

  return (
    <li className="ask-card">
      <div className="ask-head">
        <span><strong>{ask.studentName}</strong> → {ask.alumnusName}</span>
        <StagePill stage={ask.stage} />
      </div>
      <p className="muted">
        {GOALS[ask.goal]} · {FORMATS[ask.format]} · {new Date(ask.createdAt).toLocaleDateString()}
        {isMentor && <> · {ask.studentEmail}</>}
      </p>

      {draft ? (
        <form className="panel-form" onSubmit={save}>
          <AskFields form={draft} setForm={setDraft} />
          <div className="ask-actions">
            <button className="btn btn-plum">Save</button>
            <button type="button" className="btn" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <p>{ask.message}</p>
      )}
      {ask.reply && <p className="reply">Mentor: “{ask.reply}”</p>}

      {isMentor && NEXT[ask.stage].length > 0 && (
        <>
          <input
            className="reply-input"
            placeholder="Note to the student (optional)"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />
          <div className="ask-actions">
            {NEXT[ask.stage].map(([to, label]) => (
              <button key={to} className={to === "declined" ? "btn" : "btn btn-plum"} onClick={() => move(to)}>
                {label}
              </button>
            ))}
          </div>
        </>
      )}
      {!isMentor && pending && !draft && (
        <div className="ask-actions">
          <button className="btn" onClick={() => setDraft({ goal: ask.goal, format: ask.format, message: ask.message })}>Edit</button>
          <button className="btn btn-ghost" onClick={() => onWithdraw(ask)}>Withdraw</button>
        </div>
      )}
    </li>
  );
}
