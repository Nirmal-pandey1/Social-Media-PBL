import { db } from "../connect.js";

// ✅ Fetch chat messages between two users
export const getMessages = (req, res) => {
  const { userId, friendId } = req.params;
  const q = `
    SELECT * FROM messages 
    WHERE (senderId = ? AND receiverId = ?) 
       OR (senderId = ? AND receiverId = ?)
    ORDER BY createdAt ASC
  `;

  db.query(q, [userId, friendId, friendId, userId], (err, data) => {
    if (err) return res.status(500).json(err);
    return res.status(200).json(data);
  });
};

// ✅ Add new message
export const addMessage = (req, res) => {
  const { senderId, receiverId, text } = req.body;
  const q = "INSERT INTO messages (`senderId`, `receiverId`, `text`) VALUES (?, ?, ?)";

  db.query(q, [senderId, receiverId, text], (err) => {
    if (err) return res.status(500).json(err);
    return res.status(200).json("Message sent!");
  });
};
