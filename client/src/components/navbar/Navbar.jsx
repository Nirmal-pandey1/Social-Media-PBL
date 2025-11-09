import "./navbar.scss";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import { Link, useNavigate } from "react-router-dom";
import { useContext, useState, useEffect, useRef } from "react";
import { DarkModeContext } from "../../context/darkModeContext";
import { AuthContext } from "../../context/authContext";
import { makeRequest } from "../../axios";
import ChatPopup from "../chat/ChatPopup"; // ✅ Added Chat Popup

const Navbar = () => {
  const { toggle, darkMode } = useContext(DarkModeContext);
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showChat, setShowChat] = useState(false); // ✅ Chat popup toggle
  const searchRef = useRef(null);

  // 🔍 Fetch users for search
  useEffect(() => {
    const fetchUsers = async () => {
      if (searchTerm.trim() === "") {
        setResults([]);
        setShowDropdown(false);
        return;
      }
      try {
        const res = await makeRequest.get(`/users/search?q=${searchTerm}`);
        setResults(res.data);
        setShowDropdown(true);
      } catch (err) {
        console.log(err);
      }
    };

    const delayDebounce = setTimeout(fetchUsers, 300);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  // 🖱️ Hide dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 🔄 Follow / Unfollow logic
  const handleFollow = async (userId, isFollowing) => {
    try {
      if (isFollowing) {
        await makeRequest.delete("/relationships", {
          data: { followedUserId: userId },
        });
      } else {
        await makeRequest.post("/relationships", { userId });
      }

      setResults((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, following: !isFollowing } : user
        )
      );
    } catch (err) {
      console.log("Follow toggle error:", err);
    }
  };

  // 🧭 Navigate to profile
  const goToProfile = (userId) => {
    setSearchTerm("");
    setShowDropdown(false);
    navigate(`/profile/${userId}`);
  };

  return (
    <div className="navbar">
      <div className="left">
        <Link to="/" style={{ textDecoration: "none" }}>
          <span>lamasocial</span>
        </Link>
        <HomeOutlinedIcon />
        {darkMode ? (
          <WbSunnyOutlinedIcon onClick={toggle} />
        ) : (
          <DarkModeOutlinedIcon onClick={toggle} />
        )}
      </div>

      <div className="right">
        {/* 🔍 Search Bar */}
        <div className="search" ref={searchRef}>
          <SearchOutlinedIcon />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => results.length > 0 && setShowDropdown(true)}
          />

          {showDropdown && results.length > 0 && (
            <div className="search-results">
              {results.map((user) => {
                const isFollowing = user.following;
                return (
                  <div className="search-item" key={user.id}>
                    <div
                      className="user-info"
                      onClick={() => goToProfile(user.id)}
                    >
                      <img
                        src={
                          user.profilePic
                            ? `/upload/${user.profilePic}`
                            : "/default.png"
                        }
                        alt=""
                      />
                      <span>{user.name}</span>
                    </div>
                    <button
                      className={isFollowing ? "following" : ""}
                      onClick={() => handleFollow(user.id, isFollowing)}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 💬 Messages & Notifications */}
        <EmailOutlinedIcon onClick={() => setShowChat(true)} /> {/* ✅ Opens Chat */}
        <NotificationsOutlinedIcon />

        {/* 👤 User Info */}
        <Link
          to={`/profile/${currentUser.id}`}
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <div className="user">
            <img src={"/upload/" + currentUser.profilePic} alt="" />
            <span>{currentUser.name}</span>
          </div>
        </Link>
      </div>

      {/* 🗨️ Chat Popup Overlay */}
      {showChat && (
        <ChatPopup
          onClose={() => setShowChat(false)}
          currentUser={currentUser}
        />
      )}
    </div>
  );
};

export default Navbar;
