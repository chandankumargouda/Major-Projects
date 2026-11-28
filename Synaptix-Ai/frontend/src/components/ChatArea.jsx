
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import Nav from "./Nav.jsx";
import MessageList from "./MessageList.jsx";
import ChatInput from "./ChatInput.jsx";

import getMessage from "../featues/getMessage.js";

import { setMessage } from "../redux/messageSlice.js";

export default function ChatArea() {
  const dispatch = useDispatch();

  const { selectedConversation } = useSelector(
    (state) => state.conversation
  );

  // Fetch conversation messages
  useEffect(() => {
    let ignore = false;

    const getMsg = async () => {
      if (
        !selectedConversation?._id ||
        selectedConversation.title === "New Chat"
      ) {
        dispatch(setMessage([]));
        return;
      }

      try {
        const data = await getMessage(selectedConversation._id);

        // Handle common API response structures
        const fetchedMessages = Array.isArray(data)
          ? data
          : data?.messages ??
            data?.message ??
            data?.data ??
            [];

        if (!ignore) {
          dispatch(
            setMessage(
              Array.isArray(fetchedMessages) ? fetchedMessages : []
            )
          );
        }
      } catch (error) {
        console.error("GET MESSAGES ERROR:", error);

        if (!ignore) {
          dispatch(setMessage([]));
        }
      }
    };

    getMsg();

    return () => {
      ignore = true;
    };
  }, [selectedConversation?._id, selectedConversation?.title, dispatch]);

  return (
    <main className="relative flex min-w-0 w-0 flex-1 flex-col overflow-hidden bg-[#080b14] text-white">

      {/* Background Glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-blue-600/10 blur-[120px]" />

        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-violet-600/10 blur-[120px]" />
      </div>

      {/* Header */}
      <Nav />

      {/* Messages */}
      <MessageList />

      {/* Input */}
      <ChatInput />

    </main>
  );
}
