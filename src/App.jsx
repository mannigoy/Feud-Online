import { BrowserRouter } from "react-router-dom";
import Lobby from "./pages/Lobby";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#f5f5f5] font-light text-[#111]">
        <Lobby />
      </div>
    </BrowserRouter>
  );
}