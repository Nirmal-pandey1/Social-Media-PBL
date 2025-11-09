import "./chatPopup.scss";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import { useEffect, useState } from "react";
import { makeRequest } from "../../axios";

const ChatPopup = ({ onClose, currentUser }) => {
  const [friends, setFriends] = useState([]);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  // 🧑‍🤝‍🧑 Fetch following users
  useEffect(() => {
    const fetchFriends = async () => {
      try {
        const res = await makeRequest.get("/users/friends");
        setFriends(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchFriends();
  }, []);

  // 💬 Fetch messages for selected friend
 useEffect(() => {
  if (!selectedFriend) return;

  const fetchMessages = async () => {
    try {
      const res = await makeRequest.get(
        `/messages/${currentUser.id}/${selectedFriend.id}`
      );
      setMessages(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  fetchMessages();
  const interval = setInterval(fetchMessages, 3000); // refresh every 3 sec
  return () => clearInterval(interval);
}, [selectedFriend]);


  const handleSend = async () => {
    if (!text.trim() || !selectedFriend) return;
    try {
      await makeRequest.post("/messages", {
        senderId: currentUser.id,
        receiverId: selectedFriend.id,
        text,
      });
      setMessages((prev) => [...prev, { senderId: currentUser.id, text }]);
      setText("");
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="chat-popup">
      <div className="chat-container">
        <div className="chat-header">
          <h3>Messages</h3>
          <CloseOutlinedIcon onClick={onClose} />
        </div>

        <div className="chat-body">
          <div className="friends-list">
            {friends.map((f) => (
              <div
                key={f.id}
                className={`friend-item ${
                  selectedFriend?.id === f.id ? "active" : ""
                }`}
                onClick={() => setSelectedFriend(f)}
              >
                <img
                  src={f.profilePic ? `/upload/${f.profilePic}` : "/default.png"}
                  alt=""
                />
                <span>{f.name}</span>
              </div>
            ))}
          </div>

          <div className="messages-section">
            {selectedFriend ? (
              <>
                <div className="messages">
                  {messages.map((m, index) => (
                    <div
                      key={index}
                      className={`message ${
                        m.senderId === currentUser.id ? "sent" : "received"
                      }`}
                    >
                      {m.text}
                    </div>
                  ))}
                </div>
                <div className="send-box">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                  <button onClick={handleSend}>Send</button>
                </div>
              </>
            ) : (
              <div className="no-friend">Select a friend to chat</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPopup;
