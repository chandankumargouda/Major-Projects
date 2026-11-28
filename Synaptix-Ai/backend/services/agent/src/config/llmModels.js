import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);

// Load agent/.env
dotenv.config({
  path: path.resolve(currentDir, "../../.env"),
});

// Groq Model
const groq = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY,
  model: "openai/gpt-oss-120b",
  temperature: 0.7,
});

// Gemini Model for Coding
const gemini = new ChatGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_API_KEY,
  model: "gemini-3.8-flash",
});

export const getModel = (agent) => {
  switch (agent) {
    case "chat":
    case "search":
    case "ppt":
      return groq;

    case "coding":
      return gemini;

    default:
      return groq;
  }
};
