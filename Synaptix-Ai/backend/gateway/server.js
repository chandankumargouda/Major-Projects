
import express from "express";
import dotenv from "dotenv";
import proxy from "express-http-proxy";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import { getCurrentUser } from "./controller/user.controller.js";
import protect from "./middleware/auth.middleware.js";
import { proxyWithHeader } from "./utils/proxyWithHeader.js";
import morgan from "morgan";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Get current directory
const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);

// Agent generated files directory
const generatedDir = path.resolve(
  currentDir,
  "../services/agent/public/generated"
);

// Middlewares
app.use(cookieParser());
app.use(express.json());

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(morgan("dev"));

// Serve generated PPT, PDF and other files
app.use(
  "/generated",
  express.static(generatedDir, {
    dotfiles: "deny",
    index: false,
  })
);
app.use(
  "/generated",
  proxy(process.env.AGENT_SERVISE, {
    proxyReqPathResolver: (req) =>
      `/generated${req.url}`,
  })
);
app.use(
  "/generated",
  proxy(process.env.AGENT_SERVISE, {
    proxyReqPathResolver: (req) => req.originalUrl,
  })
);
// Authentication routes
app.use("/api/auth", proxy(process.env.AUTH_SERVISE));

// Chat routes
app.use(
  "/api/chat",
  protect,
  proxyWithHeader(process.env.CHAT_SERVISE)
);

// Agent routes
app.use(
  "/api/agent",
  protect,
  proxyWithHeader(process.env.AGENT_SERVISE)
);

// Current user
app.get("/api/me", protect, getCurrentUser);

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Gateway service is running",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Gateway running on port ${PORT}`);
  console.log(`Generated files directory: ${generatedDir}`);
});
