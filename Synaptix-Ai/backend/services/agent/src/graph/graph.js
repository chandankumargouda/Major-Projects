
import { StateGraph, START, END } from "@langchain/langgraph";

import { chat } from "../agents/chat.agent.js";
import { coding } from "../agents/coding.agent.js";
import { visionAgent } from "../agents/vision.agent.js";
import { pdfAgent } from "../agents/pdf.agent.js";
import { pptAgent } from "../agents/ppt.agent.js";
import { search } from "../agents/search.agent.js";

import { router } from "./router.js";
import { agentState } from "./state.js";

// Create workflow
const workflow = new StateGraph(agentState);

// Register agents
workflow.addNode("router", router);
workflow.addNode("chat", chat);
workflow.addNode("search", search);
workflow.addNode("coding", coding);
workflow.addNode("pdf", pdfAgent);
workflow.addNode("ppt", pptAgent);
workflow.addNode("vision", visionAgent);

// Starting point
workflow.addEdge(START, "router");

// Route to appropriate agent
workflow.addConditionalEdges(
  "router",
  (state) => {
    switch (state.agent) {
      case "chat":
        return "chat";

      case "search":
        return "search";

      case "coding":
        return "coding";

      case "pdf":
        return "pdf";

      case "ppt":
        return "ppt";

      case "vision":
        return "vision";

      default:
        return "chat";
    }
  },
  {
    chat: "chat",
    search: "search",
    coding: "coding",
    pdf: "pdf",
    ppt: "ppt",
    vision: "vision",
  }
);

// Agent execution flow
workflow.addEdge("search", "chat");

workflow.addEdge("chat", END);
workflow.addEdge("coding", END);
workflow.addEdge("pdf", END);
workflow.addEdge("ppt", END);
workflow.addEdge("vision", END);

// Compile workflow
export const graph = workflow.compile();
