import { getModel } from "../config/llmModels.js";

export const router = async (state) => {
  if (state.agent && state.agent !== "auto") {
    return {
      ...state,
      agent: state.agent,
    };
  }
  const llm = await getModel("router");

  const prompt = `You are an intelligent AI Agent Router. Your task is to understand the user's request and route it to the most appropriate agent.

### Available Agents

1. **chat:** Handles general conversations, explanations, educational questions, brainstorming, and guidance.
2. **search:** Handles web searches, latest updates, real-time information, research, and fact-checking.
3. **coding:** Handles code generation, debugging, error fixing, programming concepts, and software development.
4. **pdf:** Handles PDF creation, editing, reading, summarizing, conversion, and content extraction.
5. **ppt:** Handles presentation creation, slide editing, presentation analysis, and speaking scripts.
6. **vision:** Handles image generation, editing, enhancement, background removal, and image-related requests.

### Routing Instructions

- Understand the actual intention behind the user's message, not just individual keywords.
- Select the agent that best matches the primary task.
- If the request requires current or external information, choose "search".
- If the request involves implementing or fixing code, choose "coding".
- For PDF, PPT, and image-related tasks, choose their respective specialized agents.
- For general questions and explanations, choose "chat".
- If multiple tasks are mentioned, prioritize the main requested action.

### Output Format

Return exactly one agent name:

"chat", "search", "coding", "pdf", "ppt", or "vision".

Do not provide explanations, punctuation, or additional text.
    `;

  const response = await llm.invoke(prompt);

  return {
    ...state,
    agent: response.content.trim().toLowerCase(),
  };
};
