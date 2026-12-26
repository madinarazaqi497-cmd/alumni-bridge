// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Goal, format and message inputs, shared by "new request" and "edit request"
export const GOALS = {
  "cv-review": "CV review",
  "mock-interview": "Mock interview",
  "career-advice": "Career advice",
  "project-feedback": "Project feedback"
};
export const FORMATS = { online: "Online call", "on-campus": "On campus", chat: "Chat only" };

export default function AskFields({ form, setForm }) {
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const options = (list) => Object.entries(list).map(([v, t]) => <option key={v} value={v}>{t}</option>);

  return (
    <>
      <div className="row">
        <label>Goal<select value={form.goal} onChange={update("goal")}>{options(GOALS)}</select></label>
        <label>Format<select value={form.format} onChange={update("format")}>{options(FORMATS)}</select></label>
      </div>
      <label>Message (min 10 characters)
        <textarea rows="5" value={form.message} onChange={update("message")} required />
      </label>
    </>
  );
}
