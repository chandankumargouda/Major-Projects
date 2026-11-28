
import { Annotation } from "@langchain/langgraph";

export const agentState = Annotation.Root({
  prompt: Annotation(),
  aiResponse: Annotation(),
  agent: Annotation(),
  conversationId: Annotation(),
  searchResults: Annotation(),
  images: Annotation(),
// Uploaded image for Vision Agent
  image: Annotation(),
  // Generated file information
  fileUrl: Annotation(),
  fileName: Annotation(),
});
