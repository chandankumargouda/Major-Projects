
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import connectDb from "./src/config/db.js";
import router from "./src/routes/agent.route.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Get current directory
const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);

// Generated files directory
const generatedDir = path.resolve(
  currentDir,
  "public/generated"
);

// Connect MongoDB
connectDb();

// Middleware
app.use(express.json());

// Serve generated files
app.use(
  "/generated",
  express.static(generatedDir, {
    dotfiles: "deny",
    index: false,
  })
);
app.use(
  "/generated",
  express.static(
    path.resolve(process.cwd(), "public/generated")
  )
);

// Agent routes
app.use("/", router);

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Agent service is running",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Agent is running on port ${PORT}`);
  console.log(`Generated files directory: ${generatedDir}`);
});
