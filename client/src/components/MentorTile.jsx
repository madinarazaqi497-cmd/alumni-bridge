// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function MentorTile({ alumnus }) {
  const { user } = useAuth();
  const full = alumnus.openSlots <= 0;
  const initials = alumnus.fullName.split(" ").map((w) => w[0]).join("").slice(0, 2);

  return (
    <article className="mentor-tile">
      <header>
        <span className="avatar">{initials}</span>
        <div>
          <h3>{alumnus.fullName}</h3>
          <p className="muted">
            {alumnus.position} · {alumnus.company} · class of {alumnus.gradYear}
          </p>
        </div>
      </header>
      <p>{alumnus.about}</p>
      <div className="chips">
        {alumnus.fields.map((f) => (
          <span key={f} className="chip">{f}</span>
        ))}
      </div>
      <footer>
        <span className={full ? "slots slots-none" : "slots"}>
          {full ? "No open slots" : `${alumnus.openSlots} open slot${alumnus.openSlots > 1 ? "s" : ""}`}
        </span>
        {full ? (
          <button className="btn" disabled>Full</button>
        ) : user?.role !== "alumnus" && (
          <Link className="btn btn-ember" to={`/ask/${alumnus.id}`}>Request mentorship</Link>
        )}
      </footer>
    </article>
  );
}
