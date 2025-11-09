import express from "express";
import { getMessages, addMessage } from "../controllers/messages.js";

const router = express.Router();

router.get("/:userId/:friendId", getMessages); // get chat history
router.post("/", addMessage); // save a new message

export default router;
