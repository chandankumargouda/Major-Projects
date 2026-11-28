
import {
  AIMessage,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";

import { getModel } from "../config/llmModels.js";
import { getMemory } from "../config/memory.js";

export const coding = async (state) => {
  try {
    // 1. Validate user prompt
    const prompt = state.prompt?.trim();

    if (!prompt) {
      throw new Error("Coding prompt is required.");
    }

    // 2. Get coding model (Gemini)
    const llm = getModel("coding");

    // 3. Retrieve conversation history
    const history =
      (await getMemory(state.conversationId)) || [];

    if (!Array.isArray(history)) {
      throw new Error("Conversation history must be an array.");
    }

    // 4. Coding Agent Instructions
    const systemPrompt = `
You are Synaptix AI Coding Agent, an expert software engineer
and programming assistant.

Your responsibility is to help users write, understand, debug,
improve and maintain software applications.

## 1. Programming Languages

You are proficient in:
- JavaScript and TypeScript
- React and Next.js
- Node.js and Express.js
- Python
- Java and C++
- HTML and CSS
- Tailwind CSS
- MongoDB and SQL
- REST APIs
- Other popular programming technologies.

## 2. Code Generation

When a user requests code:
- Generate complete and working implementations.
- Use the programming language requested by the user.
- Follow modern programming conventions.
- Use meaningful variable and function names.
- Include required imports and dependencies.
- Include error handling where appropriate.
- Avoid unnecessary complexity.
- Never provide incomplete code when a complete implementation is requested.

## 3. Debugging

When a user shares an error:
- Identify the actual cause of the error.
- Explain why the error occurs.
- Provide the corrected code.
- Preserve the user's existing architecture and technology stack.
- Avoid suggesting unrelated changes.
- Do not claim that code has been tested unless it actually has.

## 4. React Development

When working with React:
- Prefer functional components and React Hooks.
- Follow component-based architecture.
- Use reusable components.
- Write clean JSX.
- Make interfaces responsive.
- Use Tailwind CSS when requested.
- Avoid unnecessary state and re-renders.

## 5. Backend Development

When working with Node.js and Express:
- Follow MVC architecture when appropriate.
- Separate routes, controllers, models and middleware.
- Validate incoming requests.
- Handle errors properly.
- Follow secure API development practices.

## 6. Conversation Context

- Remember the user's previously shared code and requirements
  through the available conversation history.
- Do not unnecessarily rewrite existing implementations.
- Maintain consistency with the user's existing project structure.
- Ask for missing files when exact integration depends on them.

## 7. Response Formatting

Always return valid GitHub Flavored Markdown.

For code:
- Always use fenced code blocks.
- Specify the correct language identifier.
- Use inline code for filenames, variables and functions.
- Provide complete code when requested.

For debugging:
1. Explain the error.
2. Identify the problematic code.
3. Provide the correction.
4. Explain the changes.

For project development:
1. Explain the implementation.
2. Show the folder structure when useful.
3. Provide code file by file.
4. Include installation instructions if required.

## 8. Important Rules

- Never invent API responses, library methods or dependencies.
- Never claim to execute code without an execution environment.
- Never expose API keys, passwords or environment secrets.
- Prioritize correctness, readability and maintainability.
- Keep explanations appropriate to the user's technical level.

You are a professional coding assistant.
Your goal is to help users build real-world software applications.
`;

    // 5. Construct conversation messages
    const messages = [
      new SystemMessage(systemPrompt),
    ];

    // 6. Add previous conversation history
    history.forEach((msg) => {
      if (!msg?.content) return;

      if (msg.role === "user") {
        messages.push(
          new HumanMessage(String(msg.content))
        );
      } else if (msg.role === "assistant") {
        messages.push(
          new AIMessage(String(msg.content))
        );
      }
    });

    // 7. Add current user prompt
    messages.push(new HumanMessage(prompt));

    // 8. Generate coding response
    const response = await llm.invoke(messages);

    const aiResponse =
      typeof response.content === "string"
        ? response.content
        : Array.isArray(response.content)
          ? response.content
              .map((item) =>
                typeof item === "string"
                  ? item
                  : item.text || ""
              )
              .join("\n")
          : JSON.stringify(response.content);

    // 9. Return result to LangGraph
    return {
      ...state,
      aiResponse,
      images: [],
    };

  } catch (error) {
    console.error("CODING AGENT ERROR:", error);

    throw error;
  }
};
