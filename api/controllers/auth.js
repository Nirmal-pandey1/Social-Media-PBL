import { db } from "../connect.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = (req, res) => {
  const { username, email, password, name } = req.body;

  // 1️⃣ Basic empty field validation
  if (!username || !email || !password || !name) {
    return res.status(400).json("All fields are required!");
  }

  // 2️⃣ Password validation (must contain at least one special char)
  const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;
  if (!specialCharRegex.test(password)) {
    return res
      .status(400)
      .json("Password must contain at least one special character!");
  }

  // 3️⃣ Check if username OR email already exists
  const qCheck = "SELECT * FROM users WHERE username = ? OR email = ?";
  db.query(qCheck, [username, email], (err, data) => {
    if (err) return res.status(500).json(err);
    if (data.length > 0) {
      // check which one is duplicate
      const existingUser = data[0];
      if (existingUser.username === username) {
        return res.status(409).json("Username already taken!");
      } else {
        
        return res.status(409).json("Email already registered!");
        
      }
    }

    // 4️⃣ Hash password
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    // 5️⃣ Default profile and cover images
    const defaultProfilePic = "default_Profile.png"; // inside /public/upload
    const defaultCoverPic = "default_coverPic.png";

    // 6️⃣ Insert new user
    const qInsert = `
      INSERT INTO users (username, email, password, name, profilePic, coverPic)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const values = [
      username,
      email,
      hashedPassword,
      name,
      defaultProfilePic,
      defaultCoverPic,
    ];

    db.query(qInsert, values, (err) => {
      if (err) return res.status(500).json(err);
      return res.status(200).json("User registered successfully!");
    });
  });
};

export const login = (req, res) => {
  const q = "SELECT * FROM users WHERE username = ?";

  db.query(q, [req.body.username], (err, data) => {
    if (err) return res.status(500).json(err);
    if (data.length === 0) return res.status(404).json("User not found!");

    const checkPassword = bcrypt.compareSync(
      req.body.password,
      data[0].password
    );

    if (!checkPassword)
      return res.status(400).json("Wrong password or username!");

    const token = jwt.sign({ id: data[0].id }, "secretkey");

    const { password, ...others } = data[0];

    res
      .cookie("accessToken", token, {
        httpOnly: true,
      })
      .status(200)
      .json(others);
  });
};

export const logout = (req, res) => {
  res.clearCookie("accessToken",{
    secure:true,
    sameSite:"none"
  }).status(200).json("User has been logged out.")
};
