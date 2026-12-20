
import { useState, useEffect, useCallback } from "react";
import {
  Home,
  Search,
  ArrowLeftRight,
  Bell,
  UserCircle,
  Menu,
  X,
  GraduationCap,
  LogIn,
  UserPlus,
  LogOut,
  ChevronDown,
  CalendarDays,
  Users,
  MessageCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState(null);

  const { user, logout, loading, isAuthenticated } = useAuth();

  const fetchNavbarProfile = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const response = await api.get("/profile");
      setProfile(response.data.user);
    } catch (error) {
      console.error("Unable to load navbar profile:", error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchNavbarProfile();

    const handleProfileUpdate = () => {
      fetchNavbarProfile();
    };

    window.addEventListener("profileUpdated", handleProfileUpdate);

    return () => {
      window.removeEventListener("profileUpdated", handleProfileUpdate);
    };
  }, [fetchNavbarProfile]);

  const displayName = profile?.name || user?.name || "My Account";
  const displayAvatar = profile?.avatar || user?.avatar;

  const navLinks = [
    { name: "Home", href: "#home", icon: Home },
    { name: "Explore Skills", href: "#skills", icon: Search },
    { name: "My Exchanges", href: "#exchanges", icon: ArrowLeftRight },
    ...(isAuthenticated
      ? [
          { name: "Sessions", href: "/sessions", icon: CalendarDays },
          { name: "Peer Matching", href: "/peer-matching", icon: Users },
          { name: "Messages", href: "/chat", icon: MessageCircle },
        ]
      : []),
  ];

  const handleLogout = async () => {
    try {
      await logout();
      setProfileOpen(false);
      setMenuOpen(false);
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav className="navbar">
      <a
        href="#home"
        className="navbar-brand"
        onClick={() => setMenuOpen(false)}
      >
        <span className="brand-icon">
          <GraduationCap size={27} />
        </span>

        <span>
          Skill<span className="brand-highlight">Swap</span>
          <small>LEARN • SHARE • GROW</small>
        </span>
      </a>

      <div className={`navbar-links ${menuOpen ? "active" : ""}`}>
        {navLinks.map((link) => {
          const Icon = link.icon;

          return (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={17} />
              {link.name}
            </a>
          );
        })}
      </div>

      <div className="navbar-actions">
        {isAuthenticated ? (
          <>
            <button
              className="navbar-icon"
              type="button"
              aria-label="Notifications"
              title="Notifications"
              onClick={() => {
                window.location.href = "/notifications";
              }}
            >
              <Bell size={20} />
            </button>

            <div className="profile-wrapper">
              <button
                className="profile-button"
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                {displayAvatar ? (
                  <img
                    src={displayAvatar}
                    alt="Profile"
                    className="navbar-avatar"
                  />
                ) : (
                  <UserCircle size={23} />
                )}

                <span>{displayName}</span>
                <ChevronDown size={15} />
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-info">
                    <strong>{displayName}</strong>
                    <small>
                      {profile?.email || user?.email || ""}
                    </small>
                  </div>

                  <a href="/profile">
                    <UserCircle size={17} />
                    My Profile
                  </a>

                  <button type="button" onClick={handleLogout}>
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          !loading && (
            <div className="auth-buttons">
              <a href="/login" className="login-btn">
                <LogIn size={17} />
                Login
              </a>

              <a href="/register" className="register-btn">
                <UserPlus size={17} />
                Get Started
              </a>
            </div>
          )
        )}

        <button
          className="navbar-menu"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
