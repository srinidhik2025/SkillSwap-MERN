
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  UserCircle,
  Camera,
  Upload,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import "./EditProfile.css";

function EditProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/profile");
        const profile = response.data.user;

        setName(profile?.name || "");
        setBio(profile?.bio || "");
        setAvatar(profile?.avatar || "");
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setError("");
    setMessage("");
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleAvatarUpload = async () => {
    if (!selectedFile) {
      setError("Please choose a picture first.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("avatar", selectedFile);

      const response = await api.post(
        "/profile/avatar",
        formData
      );

      setAvatar(response.data.avatar);
      setSelectedFile(null);
      setMessage("Profile picture uploaded successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Profile picture upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await api.put("/profile", {
        name,
        bio,
      });

      setMessage("Profile updated successfully!");

      setTimeout(() => {
        navigate("/profile");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-profile-loading">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="edit-profile-page">
      <div className="edit-profile-container">
        <Link to="/profile" className="edit-profile-back">
          <ArrowLeft size={18} />
          Back to Profile
        </Link>

        <div className="edit-profile-card">
          <div className="edit-profile-heading">
            <h1>Edit Profile</h1>
            <p>Update your SkillSwap profile information.</p>
          </div>

          <div className="avatar-upload-section">
            <div className="avatar-preview">
              {preview || avatar ? (
                <img
                  src={preview || avatar}
                  alt="Profile preview"
                />
              ) : (
                <UserCircle size={90} />
              )}
            </div>

            <label
              htmlFor="avatar"
              className="avatar-choose-button"
            >
              <Camera size={17} />
              Choose Picture
            </label>

            <input
              id="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              hidden
            />

            {selectedFile && (
              <button
                type="button"
                className="avatar-upload-button"
                onClick={handleAvatarUpload}
                disabled={uploading}
              >
                <Upload size={17} />
                {uploading ? "Uploading..." : "Upload Picture"}
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="name">Full Name</label>

            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              minLength={2}
              maxLength={50}
              required
            />

            <label htmlFor="email">Email Address</label>

            <input
              id="email"
              type="email"
              value={user?.email || ""}
              disabled
            />

            <label htmlFor="bio">About Me</label>

            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others about yourself..."
              maxLength={500}
              rows={5}
            />

            <p className="edit-profile-count">
              {bio.length}/500 characters
            </p>

            {error && (
              <p className="edit-profile-error">{error}</p>
            )}

            {message && (
              <p className="edit-profile-success">{message}</p>
            )}

            <button type="submit" disabled={saving}>
              <Save size={18} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditProfile;
