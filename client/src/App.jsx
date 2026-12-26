// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
import { Routes, Route } from "react-router-dom";
import NavRail from "./components/NavRail.jsx";
import WatermarkStrip from "./components/WatermarkStrip.jsx";
import PulsePage from "./pages/PulsePage.jsx";
import MentorsPage from "./pages/MentorsPage.jsx";
import AskPage from "./pages/AskPage.jsx";
import InboxPage from "./pages/InboxPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { Protected } from "./AuthContext.jsx";

export default function App() {
  return (
    <div className="bridge-shell">
      <NavRail />
      <main className="bridge-main">
        <Routes>
          <Route path="/" element={<PulsePage />} />
          <Route path="/mentors" element={<MentorsPage />} />
          <Route path="/ask/:alumnusId" element={<Protected role="student"><AskPage /></Protected>} />
          <Route path="/inbox" element={<Protected><InboxPage /></Protected>} />
          <Route path="/profile" element={<Protected role="alumnus"><ProfilePage /></Protected>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<p className="empty">Page not found.</p>} />
        </Routes>
      </main>
      <WatermarkStrip />
    </div>
  );
}
