import { db } from "../connect.js";
import jwt from "jsonwebtoken";

// ✅ Get a specific user
export const getUser = (req, res) => {
  const userId = req.params.userId;
  const q = "SELECT * FROM users WHERE id=?";

  db.query(q, [userId], (err, data) => {
    if (err) return res.status(500).json(err);
    const { password, ...info } = data[0];
    return res.json(info);
  });
};

// ✅ Update user info
export const updateUser = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not authenticated!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q =
      "UPDATE users SET `name`=?, `city`=?, `website`=?, `profilePic`=?, `coverPic`=? WHERE id=?";

    const values = [
      req.body.name,
      req.body.city,
      req.body.website,
      req.body.profilePic,
      req.body.coverPic,
      userInfo.id,
    ];

    db.query(q, values, (err, data) => {
      if (err) return res.status(500).json(err);

      if (data.affectedRows > 0) {
        // ✅ Fetch updated user and return it
        const getUserQuery = "SELECT * FROM users WHERE id = ?";
        db.query(getUserQuery, [userInfo.id], (err2, updatedUser) => {
          if (err2) return res.status(500).json(err2);
          return res.json(updatedUser[0]);
        });
      } else {
        return res.status(403).json("You can update only your account!");
      }
    });
  });
};

// ✅ Search users by name
export const searchUsers = (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).json("Search query required");

  const query = "SELECT id, name, profilePic FROM users WHERE name LIKE ?";
  db.query(query, [`%${q}%`], (err, data) => {
    if (err) return res.status(500).json(err);
    res.status(200).json(data);
  });
};

// ✅ Suggestion list for RightBar
export const getSuggestions = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `
      SELECT id, name, profilePic FROM users
      WHERE id != ?
      AND id NOT IN (
        SELECT followedUserId FROM relationships WHERE followerUserId = ?
      )
      ORDER BY RAND()
      LIMIT 5
    `;

    db.query(q, [userInfo.id, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};

// ✅ Get all friends (people the user follows)
export const getFriends = (req, res) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json("Not logged in!");

  jwt.verify(token, "secretkey", (err, userInfo) => {
    if (err) return res.status(403).json("Token is not valid!");

    const q = `
      SELECT u.id, u.name, u.profilePic 
      FROM relationships AS r
      JOIN users AS u ON r.followedUserId = u.id
      WHERE r.followerUserId = ? 
      AND u.id != ?
    `;

    db.query(q, [userInfo.id, userInfo.id], (err, data) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json(data);
    });
  });
};
