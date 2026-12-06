import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/ui/Navbar.jsx";
import PlayerProvider from "./context/PlayerProvider.jsx";
import Lobby from "./pages/Lobby";
import WaitingRoom from "./pages/WaitingRoom";
import GameBoard from "./pages/GameBoard";
import Results from "./pages/Results";
import Leaderboard from "./pages/Leaderboard";
import Profile from "./pages/Profile.jsx";

export default function App() {
  return (
    <PlayerProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#f5f5f5] font-light text-[#111]">
          <Navbar />
          <Routes>
            <Route path="/" element={<Lobby />} />
            <Route path="/room/:code" element={<WaitingRoom />} />
            <Route path="/game/:code" element={<GameBoard />} />
            <Route path="/results/:code" element={<Results />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/profile/:name" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </PlayerProvider>
  );
}
