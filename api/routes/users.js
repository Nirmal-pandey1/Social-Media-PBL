import express from "express";
import {
  getUser,
  updateUser,
  searchUsers,
  getSuggestions,
  getFriends, // 👈 added
} from "../controllers/user.js";

const router = express.Router();

router.get("/find/:userId", getUser);
router.put("/", updateUser);
router.get("/search", searchUsers);
router.get("/suggestions", getSuggestions);
router.get("/friends", getFriends); // 👈 new route

export default router;

