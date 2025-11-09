import "./rightBar.scss";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { useContext } from "react";
import { AuthContext } from "../../context/authContext";
import { Link } from "react-router-dom";

const RightBar = () => {
  const { currentUser } = useContext(AuthContext);
  const queryClient = useQueryClient();

  // ✅ Fetch random suggestions (only once when user logs in / refresh)
  const { isLoading, error, data } = useQuery(["suggestions"], () =>
    makeRequest.get("/users/suggestions").then((res) => res.data)
  );

  // ✅ Mutation to follow user
  const followMutation = useMutation(
    (userId) => makeRequest.post("/relationships", { userId }),
    {
      onSuccess: () => {
        // Refresh suggestions after following
        queryClient.invalidateQueries(["suggestions"]);
        queryClient.invalidateQueries(["relationships"]); // optional if you show following list somewhere
      },
    }
  );

  // ✅ Handle Follow
  const handleFollow = (userId) => {
    followMutation.mutate(userId);
    // Instantly change the button text before API finishes
    queryClient.setQueryData(["suggestions"], (oldData) =>
      oldData
        ? oldData.map((u) =>
            u.id === userId ? { ...u, isFollowing: true } : u
          )
        : []
    );
  };

  // ✅ Handle Dismiss (remove user locally)
  const handleDismiss = (userId) => {
    queryClient.setQueryData(["suggestions"], (oldData) =>
      oldData ? oldData.filter((user) => user.id !== userId) : []
    );
  };

  return (
    <div className="rightBar">
      <div className="container">
        {/* -------------------- SUGGESTIONS SECTION -------------------- */}
        <div className="item">
          <span>Suggestions For You</span>

          {isLoading ? (
            <p>Loading suggestions...</p>
          ) : error ? (
            <p>Something went wrong!</p>
          ) : data?.length === 0 ? (
            <p>No new suggestions right now</p>
          ) : (
            data.map((user) => (
              <div className="user" key={user.id}>
                <div className="userInfo">
                  {/* 👇 Click on name or photo opens their profile */}
                  <Link
                    to={`/profile/${user.id}`}
                    style={{ textDecoration: "none", color: "inherit" }}
                  >
                    <img
                      src={
                        user.profilePic
                          ? "/upload/" + user.profilePic
                          : "https://cdn-icons-png.flaticon.com/512/847/847969.png"
                      }
                      alt=""
                    />
                  </Link>

                  <Link
                    to={`/profile/${user.id}`}
                    style={{ textDecoration: "none", color: "inherit" }}
                  >
                    <span>{user.name}</span>
                  </Link>
                </div>

                <div className="buttons">
                  <button
                    onClick={() => handleFollow(user.id)}
                    disabled={user.isFollowing}
                    className={user.isFollowing ? "following" : ""}
                  >
                    {user.isFollowing ? "Following ✅" : "Follow"}
                  </button>
                  <button onClick={() => handleDismiss(user.id)}>Dismiss</button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* -------------------- LATEST ACTIVITIES SECTION -------------------- */}
        <div className="item">
          <span>Latest Activities</span>
          <div className="user">
            <div className="userInfo">
              <img
                src="https://images.pexels.com/photos/4881619/pexels-photo-4881619.jpeg?auto=compress&cs=tinysrgb&w=1600"
                alt=""
              />
              <p>
                <span>Jane Doe</span> changed their cover picture
              </p>
            </div>
            <span>1 min ago</span>
          </div>
        </div>

        {/* -------------------- ONLINE FRIENDS SECTION -------------------- */}
        <div className="item">
          <span>Online Friends</span>
          <div className="user">
            <div className="userInfo">
              <img
                src="https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=1600"
                alt=""
              />
              <div className="online" />
              <span>John Smith</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RightBar;

