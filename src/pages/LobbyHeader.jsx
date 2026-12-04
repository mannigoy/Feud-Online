import { Link } from "react-router-dom";

function LobbyHeader() {
  return (
    <header className="fixed top-5 right-6 left-6 z-10 flex items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-amber-400">
          Feud Online
        </h1>
      </div>

      <nav className="flex items-center gap-3">
        <Link
          to="/leaderboard"
          className="rounded border border-amber-600 bg-amber-400 px-4 py-2 text-sm font-medium text-slate-800 shadow-xs hover:bg-slate-50"
        >
          Leaderboard
        </Link>
        <Link
          to="/profile/guest"
          className="rounded border border-amber-600 bg-amber-400 px-4 py-2 text-sm font-medium text-slate-800 shadow-xs hover:bg-slate-50"
        >
          Player Profile
        </Link>
      </nav>
    </header>
  );
}

export default LobbyHeader;