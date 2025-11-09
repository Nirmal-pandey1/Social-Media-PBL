import { useContext, useState, useEffect, useRef } from "react";
import "./stories.scss";
import { AuthContext } from "../../context/authContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";

const Stories = () => {
  const { currentUser } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedStory, setSelectedStory] = useState(null); // ✅ story viewer
  const menuRef = useRef(null);

  // 🔹 Fetch all stories
  const { isLoading, error, data } = useQuery(["stories"], () =>
    makeRequest.get("/stories").then((res) => res.data)
  );

  // 🔹 Upload
  const upload = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await makeRequest.post("/upload", formData);
    return res.data;
  };

  // 🔹 Add story
  const addStoryMutation = useMutation(
    (newStory) => makeRequest.post("/stories", newStory),
    { onSuccess: () => queryClient.invalidateQueries(["stories"]) }
  );

  // 🔹 Delete story
  const deleteStoryMutation = useMutation(
    (storyId) => makeRequest.delete(`/stories/${storyId}`),
    { onSuccess: () => queryClient.invalidateQueries(["stories"]) }
  );

  const selectFile = () =>
    new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = (e) => resolve(e.target.files[0]);
      input.click();
    });

  const handleAddStory = async (e) => {
    e.preventDefault();
    try {
      const file = await selectFile();
      if (!file) return;
      const imgUrl = await upload(file);
      addStoryMutation.mutate({ img: imgUrl });
    } catch (err) {
      console.error("Error adding story:", err);
    }
  };

  const handleDeleteStory = (storyId) => {
    if (window.confirm("Are you sure you want to delete this story?")) {
      deleteStoryMutation.mutate(storyId);
      setOpenMenuId(null);
    }
  };

  // 🔹 Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 🔹 Auto close story after 10 seconds
  useEffect(() => {
    if (selectedStory) {
      const timer = setTimeout(() => setSelectedStory(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [selectedStory]);

  return (
    <div className="stories">
      {/* Current user upload */}
      <div className="story upload-story">
        <img src={"/upload/" + currentUser.profilePic} alt="" />
        <span>{currentUser.name}</span>
        <button className="addBtn" onClick={handleAddStory}>
          +
        </button>
      </div>

      {/* Other stories */}
      {error
        ? "Something went wrong!"
        : isLoading
        ? "Loading..."
        : data.map((story) => (
            <div className="story" key={story.id}>
              <img
                src={"/upload/" + story.img}
                alt=""
                onClick={() => setSelectedStory(story)} // ✅ open story viewer
              />
              <span>{story.name}</span>

              {/* Menu for user's stories */}
              {story.userId === currentUser.id && (
                <div className="menu" ref={menuRef}>
                  <MoreHorizIcon
                    className="dots"
                    onClick={(e) => {
                      e.stopPropagation(); // prevent opening story
                      setOpenMenuId(openMenuId === story.id ? null : story.id);
                    }}
                  />
                  {openMenuId === story.id && (
                    <div className="dropdown">
                      <button onClick={() => handleDeleteStory(story.id)}>
                        Delete Story
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

      {/* ✅ Fullscreen story viewer overlay */}
      {selectedStory && (
        <div
          className="story-viewer"
          onClick={() => setSelectedStory(null)} // close on click
        >
          <img src={"/upload/" + selectedStory.img} alt="" />
          <div className="story-info">
            <span>{selectedStory.name}</span>
            <p>Closes in 5 seconds...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stories;
