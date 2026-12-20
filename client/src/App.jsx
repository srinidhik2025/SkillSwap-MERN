
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MySkills from "./pages/MySkills";
import ExploreSkills from "./pages/ExploreSkills";
import MyExchanges from "./pages/MyExchanges";
import Notifications from "./pages/Notifications";
import Sessions from "./pages/Sessions";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import PeerMatching from "./pages/PeerMatching";
import Chat from "./pages/Chat";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/my-skills" element={<MySkills />} />
      <Route path="/explore-skills" element={<ExploreSkills />} />
      <Route path="/my-exchanges" element={<MyExchanges />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/sessions" element={<Sessions />} />
      <Route path="/chat" element={<Chat />} />

      <Route path="/profile" element={<Profile />} />
      <Route path="/edit-profile" element={<EditProfile />} />
      <Route path="/peer-matching" element={<PeerMatching />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
