import express from "express";
import assistantController from "../controllers/assistantController.js";

const assistantRouter = express.Router();

// POST /api/assistant/chat
assistantRouter.post("/chat", assistantController.chat);

export default assistantRouter;
