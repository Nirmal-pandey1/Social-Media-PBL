import "./leftBar.scss";
import FriendsIcon from "../../assets/1.png";
import Groups from "../../assets/2.png";
import Market from "../../assets/3.png";
import Watch from "../../assets/4.png";
import Memories from "../../assets/5.png";
import Events from "../../assets/6.png";
import Gaming from "../../assets/7.png";
import Gallery from "../../assets/8.png";
import Videos from "../../assets/9.png";
import Messages from "../../assets/10.png";
import Tutorials from "../../assets/11.png";
import Courses from "../../assets/12.png";
import Fund from "../../assets/13.png";
import { AuthContext } from "../../context/authContext";
import { useContext, useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { makeRequest } from "../../axios";

const LeftBar = () => {
  const { currentUser } = useContext(AuthContext);
  const [showDropdown, setShowDropdown] = useState(false);
  const [friends, setFriends] = useState([]);
  const dropdownRef = useRef(null);

  // Fetch friends only when dropdown opens
  useEffect(() => {
    if (showDropdown) {
      makeRequest
        .get("/users/friends")
        .then((res) => setFriends(res.data || []))
        .catch((err) => {
          console.error(err);
          setFriends([]);
        });
    }
  }, [showDropdown]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Unfollow handler. stopPropagation so click doesn't close dropdown.
  const handleUnfollow = async (e, friendId) => {
    e.stopPropagation();
    try {
      await makeRequest.delete(`/relationships?userId=${friendId}`);
      setFriends((prev) => prev.filter((f) => f.id !== friendId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="leftBar">
      <div className="container">
        <div className="menu">
          <Link
            to={`/profile/${currentUser.id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div className="user">
              {currentUser?.profilePic && (
                <img src={"/upload/" + currentUser.profilePic} alt="Profile" />
              )}
              <span>{currentUser.name}</span>
            </div>
          </Link>

          {/* Friends dropdown wrapper */}
          <div className="item friends-wrapper" ref={dropdownRef}>
            <div
              className="friends-toggle"
              onClick={() => setShowDropdown((s) => !s)}
            >
              <img src={FriendsIcon} alt="Friends" />
              <span>Friends</span>
            </div>

            {showDropdown && (
              <div
                className="friends-dropdown"
                onClick={(e) => {
                  // prevent clicks inside dropdown from bubbling up to the item toggle
                  e.stopPropagation();
                }}
              >
                {friends.length === 0 ? (
                  <p className="empty">No friends yet.</p>
                ) : (
                  friends.map((friend) => (
                    <div key={friend.id} className="friend-item">
                      <Link
                        to={`/profile/${friend.id}`}
                        className="friend-link"
                        onClick={() => setShowDropdown(false)}
                      >
                        <div className="friend-info">
                          <img
                            src={
                              friend.profilePic
                                ? "/upload/" + friend.profilePic
                                : "/assets/default-avatar.png"
                            }
                            alt={friend.name}
                          />
                          <span title={friend.name}>{friend.name}</span>
                        </div>
                      </Link>

                      <button
                        className="unfollow-btn"
                        onClick={(e) => handleUnfollow(e, friend.id)}
                        aria-label={`Unfollow ${friend.name}`}
                      >
                        Unfollow
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="item">
            <img src={Groups} alt="" />
            <span>Groups</span>
          </div>
          <div className="item">
            <img src={Market} alt="" />
            <span>Marketplace</span>
          </div>
          <div className="item">
            <img src={Watch} alt="" />
            <span>Watch</span>
          </div>
          <div className="item">
            <img src={Memories} alt="" />
            <span>Memories</span>
          </div>
        </div>

        <hr />

        <div className="menu">
          <span>Your shortcuts</span>
          <div className="item">
            <img src={Events} alt="" />
            <span>Events</span>
          </div>
          <div className="item">
            <img src={Gaming} alt="" />
            <span>Gaming</span>
          </div>
          <div className="item">
            <img src={Gallery} alt="" />
            <span>Gallery</span>
          </div>
          <div className="item">
            <img src={Videos} alt="" />
            <span>Videos</span>
          </div>
          <div className="item">
            <img src={Messages} alt="" />
            <span>Messages</span>
          </div>
        </div>

        <hr />

        <div className="menu">
          <span>Others</span>
          <div className="item">
            <img src={Fund} alt="" />
            <span>Fundraiser</span>
          </div>
          <div className="item">
            <img src={Tutorials} alt="" />
            <span>Tutorials</span>
          </div>
          <div className="item">
            <img src={Courses} alt="" />
            <span>Courses</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeftBar;
