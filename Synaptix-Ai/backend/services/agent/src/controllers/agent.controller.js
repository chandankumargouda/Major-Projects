
import axios from "axios";

import { graph } from "../graph/graph.js";
import { addMessage } from "../config/memory.js";

export const agent = async (req, res) => {
  try {
    const { prompt, conversationId, agent: selectedAgent } = req.body;

    // Validate request
    if (!prompt?.trim()) {
      return res.status(400).json({
        message: "Prompt is required.",
      });
    }

    if (!conversationId) {
      return res.status(400).json({
        message: "Conversation ID is required.",
      });
    }

    // Extract uploaded image
    const image = req.file
      ? {
          buffer: req.file.buffer,
          mimeType: req.file.mimetype,
          originalName: req.file.originalname,
        }
      : null;

    // Save user message in Chat Service
    await axios.post(
      `${process.env.CHAT_SERVICE}/save-message`,
      {
        conversationId,
        role: "user",
        content: prompt,
      }
    );

    // Execute LangGraph
    const result = await graph.invoke({
      prompt,
      conversationId,
      agent: selectedAgent || "chat",
      image,
    });

    const response = result.aiResponse;

    const assistantContent =
      typeof response === "string"
        ? response
        : response?.response || JSON.stringify(response);

    // Save messages in Redis memory
    await addMessage(conversationId, "user", prompt);

    await addMessage(
      conversationId,
      "assistant",
      assistantContent
    );

    // Save assistant response in Chat Service
    await axios.post(
      `${process.env.CHAT_SERVICE}/save-message`,
      {
        conversationId,
        role: "assistant",
        content: assistantContent,
        images: result.images || [],
      }
    );

    // Send response to frontend
    return res.status(200).json({
      response: assistantContent,
      images: result.images || [],
      fileUrl: result.fileUrl || null,
      fileName: result.fileName || null,
    });

  } catch (error) {
    console.error("AGENT CONTROLLER ERROR:", error);

    return res.status(500).json({
      message:
        error.response?.data?.message ||
        error.message ||
        "Something went wrong.",
    });
  }
};
