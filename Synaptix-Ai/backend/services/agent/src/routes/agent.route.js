
import express from "express";

import { agent } from "../controllers/agent.controller.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

router.post(
  "/chat",
  upload.single("image"),
  agent
);

export default router;
