
import { createSlice } from "@reduxjs/toolkit";

const conversationSlice = createSlice({
  name: "conversation",

  initialState: {
    conversations: [],
    selectedConversation: null,
  },

  reducers: {
    setConversations: (state, action) => {
      state.conversations = Array.isArray(action.payload)
        ? action.payload.filter(Boolean)
        : [];
    },

    addConversatons: (state, action) => {
      const conversation = action.payload;

      if (!conversation?._id) return;

      const exists = state.conversations.some(
        (conv) => conv?._id === conversation._id
      );

      if (!exists) {
        state.conversations.unshift(conversation);
      }
    },

    setSelectedConversation: (state, action) => {
      state.selectedConversation = action.payload;
    },

    setConvTitle: (state, action) => {
      const { title, conversationId } = action.payload;

      // Update conversation in sidebar
      const conversation = state.conversations.find(
        (conv) => conv?._id === conversationId
      );

      if (conversation) {
        conversation.title = title;
      }

      // Update selected conversation
      if (state.selectedConversation?._id === conversationId) {
        state.selectedConversation.title = title;
      }
    },
  },
});

export const {
  setConversations,
  addConversatons,
  setSelectedConversation,
  setConvTitle,
} = conversationSlice.actions;

export default conversationSlice.reducer;
