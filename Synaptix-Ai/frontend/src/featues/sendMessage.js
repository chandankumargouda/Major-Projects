
import api from "../../utils/axios";

const sendMessage = async (payload, selectedFile = null) => {
  try {
    const formData = new FormData();

    formData.append("prompt", payload.prompt);
    formData.append("conversationId", payload.conversationId);
    formData.append("agent", payload.agent);

    // Attach image if provided
    if (selectedFile) {
      formData.append("image", selectedFile);
    }

    const { data } = await api.post(
      "/api/agent/chat",
      formData
    );

    return data;

  } catch (error) {
    console.error(
      "AGENT API ERROR:",
      error.response?.data || error.message
    );

    console.error("STATUS:", error.response?.status);

    throw error;
  }
};

export default sendMessage;
