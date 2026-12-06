import { NavLink, useLocation } from "react-router-dom";
import { loadProfile } from "../../lib/profile.js";

function Navbar() {
  // Reading the location makes the bar render again on every page change,
  // so a profile saved on Results shows up straight away.
  const { pathname } = useLocation();
  // The Game Board has its own top bar.
  if (pathname.startsWith("/game/")) return null;
  const profile = loadProfile();

  return (
    <nav className="nav" aria-label="Main">
      <NavLink to="/" end className="nav-brand">
        Feud <span className="nav-tag">ONLINE</span>
      </NavLink>
      <div className="nav-links">
        <NavLink to="/leaderboard">🏆 Leaderboard</NavLink>
        {profile && (
          <NavLink to={`/profile/${encodeURIComponent(profile.name)}`}>👤 My profile</NavLink>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
