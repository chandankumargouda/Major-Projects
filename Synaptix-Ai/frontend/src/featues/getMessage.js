import api from "../../utils/axios";

const getMessage = async (conversationId) => {
  try {
    const { data } = await api.get(
      `/api/chat/get-messages/${conversationId}`
    );

    return data;
  } catch (error) {
    console.error("GET MESSAGE ERROR:", error.response?.data || error.message);
    throw error;
  }
};

export default getMessage;