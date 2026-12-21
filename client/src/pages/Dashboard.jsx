
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  UserCircle,
  BookOpen,
  Search,
  ArrowLeftRight,
  Bell,
  Settings,
  Plus,
  GraduationCap,
  Sparkles,
  LogOut,
  CalendarDays,
  Users,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import "./Dashboard.css";

function Dashboard() {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState(user);
  const [exchangeCount, setExchangeCount] = useState(0);

  // Fetch profile details
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/profile");
        setProfile(response.data.user);
      } catch (error) {
        console.error("Unable to load dashboard profile:", error);
      }
    };

    fetchProfile();
  }, []);

  // Fetch total exchange count
  useEffect(() => {
    const fetchExchangeCount = async () => {
      try {
        const response = await api.get("/exchanges/my");
        const exchangeData = response.data?.exchanges || [];

        setExchangeCount(exchangeData.length);
      } catch (error) {
        console.error(
          "Unable to load dashboard exchanges:",
          error
        );
      }
    };

    fetchExchangeCount();
  }, []);

  const offeredSkills = Array.isArray(profile?.skillsOffered)
    ? profile.skillsOffered
    : [];

  const wantedSkills = Array.isArray(profile?.skillsWanted)
    ? profile.skillsWanted
    : [];

  const displayName = profile?.name || user?.name || "User";
  const displayAvatar = profile?.avatar || user?.avatar;

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const getSkillName = (skill) => {
    if (typeof skill === "string") return skill;
    return skill?.name || skill?.title || "Skill";
  };

  return (
    <div className="dashboard-layout">
      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-logo">
          <span>
            <GraduationCap size={25} />
          </span>
          Skill<span>Swap</span>
        </Link>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="dashboard-nav">
          <Link to="/dashboard" className="dashboard-nav-link active">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/my-skills" className="dashboard-nav-link">
            <BookOpen size={19} />
            My Skills
          </Link>

          <Link to="/explore-skills" className="dashboard-nav-link">
            <Search size={19} />
            Explore Skills
          </Link>

          <Link to="/my-exchanges" className="dashboard-nav-link">
            <ArrowLeftRight size={19} />
            My Exchanges
          </Link>

          <Link to="/sessions" className="dashboard-nav-link">
            <CalendarDays size={19} />
            Sessions
          </Link>

          <Link to="/peer-matching" className="dashboard-nav-link">
            <Users size={19} />
            Peer Matching
          </Link>

          <Link to="/chat" className="dashboard-nav-link">
            <Users size={19} />
            Messages
          </Link>

          <Link to="/notifications" className="dashboard-nav-link">
            <Bell size={19} />
            Notifications
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <p className="sidebar-label">ACCOUNT</p>

          <Link to="/profile" className="dashboard-nav-link">
            <UserCircle size={19} />
            My Profile
          </Link>

          <Link to="/dashboard" className="dashboard-nav-link">
            <Settings size={19} />
            Settings
          </Link>

          <button
            className="dashboard-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>

        <div className="sidebar-footer">
          <span>SkillSwap Community</span>
          <small>Learn • Share • Grow</small>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <span className="dashboard-breadcrumb">
              Workspace / Dashboard
            </span>
            <h1>Dashboard</h1>
          </div>

          <div className="dashboard-header-user">
            <div className="dashboard-avatar">
              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt="Profile"
                  className="dashboard-avatar-image"
                />
              ) : (
                displayName.charAt(0).toUpperCase()
              )}
            </div>

            <div>
              <strong>{displayName}</strong>
              <span>Member</span>
            </div>
          </div>
        </header>

        <section className="dashboard-welcome">
          <div>
            <span className="welcome-label">
              <Sparkles size={15} />
              YOUR LEARNING SPACE
            </span>

            <h2>
              Welcome back, {displayName.split(" ")[0]}!
            </h2>

            <p>
              Ready to share what you know and learn something new today?
            </p>
          </div>

          <div className="welcome-illustration">
            <GraduationCap size={76} />
          </div>
        </section>

        {/* DASHBOARD STATISTICS */}
        <section className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon purple-stat">
              <BookOpen size={22} />
            </div>
            <span>Skills Offered</span>
            <strong>{offeredSkills.length}</strong>
            <small>Skills you can teach</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue-stat">
              <Search size={22} />
            </div>
            <span>Skills Wanted</span>
            <strong>{wantedSkills.length}</strong>
            <small>Skills you want to learn</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange-stat">
              <ArrowLeftRight size={22} />
            </div>
            <span>Exchanges</span>
            <strong>{exchangeCount}</strong>
            <small>Your exchange activity</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon green-stat">
              <GraduationCap size={22} />
            </div>
            <span>Account Status</span>
            <strong className="status-active">Active</strong>
            <small>Welcome to SkillSwap</small>
          </div>
        </section>

        {/* SKILLS SECTION */}
        <section className="dashboard-content-grid">
          {/* SKILLS OFFERED */}
          <div className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <h3>Skills I Can Teach</h3>
                <p>Share your knowledge with others.</p>
              </div>

              <Link to="/my-skills" className="panel-action">
                <Plus size={16} />
                Add Skill
              </Link>
            </div>

            {offeredSkills.length > 0 ? (
              <div className="dashboard-skill-list">
                {offeredSkills.map((skill, index) => (
                  <div
                    className="dashboard-skill-item"
                    key={index}
                  >
                    <span className="skill-dot purple-dot"></span>
                    <strong>{getSkillName(skill)}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="dashboard-empty">
                <BookOpen size={32} />
                <h4>No skills added yet</h4>
                <p>
                  Add the skills you can teach to other members.
                </p>
                <Link to="/my-skills" className="empty-action">
                  Add your first skill
                  <Plus size={16} />
                </Link>
              </div>
            )}
          </div>

          {/* SKILLS WANTED */}
          <div className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <h3>Skills I Want to Learn</h3>
                <p>Explore your learning interests.</p>
              </div>

              <Link to="/my-skills" className="panel-action">
                <Plus size={16} />
                Add Skill
              </Link>
            </div>

            {wantedSkills.length > 0 ? (
              <div className="dashboard-skill-list">
                {wantedSkills.map((skill, index) => (
                  <div
                    className="dashboard-skill-item"
                    key={index}
                  >
                    <span className="skill-dot blue-dot"></span>
                    <strong>{getSkillName(skill)}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="dashboard-empty">
                <Search size={32} />
                <h4>No learning interests yet</h4>
                <p>
                  Add skills you would like to learn from others.
                </p>
                <Link to="/my-skills" className="empty-action">
                  Add learning interest
                  <Plus size={16} />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* PROFILE SECTION */}
        <section className="dashboard-profile-panel">
          <div className="profile-panel-icon">
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt="Profile"
                className="dashboard-profile-image"
              />
            ) : (
              <UserCircle size={28} />
            )}
          </div>

          <div className="profile-panel-info">
            <h3>Your Profile</h3>

            <p>
              {profile?.email ||
                user?.email ||
                "Email not available"}
            </p>

            <p>
              {profile?.bio ||
                "Add a short introduction about yourself."}
            </p>
          </div>

          <Link
            to="/profile"
            className="profile-complete-label"
          >
            <Sparkles size={15} />
            Member
          </Link>
        </section>

        <footer className="dashboard-footer">
          © {new Date().getFullYear()} SkillSwap. Learn • Share • Grow.
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
