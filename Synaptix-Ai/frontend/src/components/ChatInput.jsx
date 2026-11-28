import { useRef, useState } from "react";
import {
  Send,
  MessageSquare,
  Search,
  Code,
  FileText,
  Presentation,
  Image,
  X,
  Mic,
  Paperclip,
  Zap,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import sendMessage from "../featues/sendMessage";
import { addMessage } from "../redux/messageSlice";
import { Maximize2, Minimize2 } from "lucide-react";
import { createConversation } from "../featues/createConversation";
import {
  addConversatons,
  setConvTitle,
  setSelectedConversation,
} from "../redux/conversationSlice";
import { updateConversation } from "../featues/updateConversation";

const tools = [
  { name: "Auto", icon: Zap },
  { name: "Chat", icon: MessageSquare },
  { name: "Search", icon: Search },
  { name: "Coding", icon: Code },
  { name: "PDF", icon: FileText },
  { name: "PPT", icon: Presentation },
  { name: "Image Gen", icon: Image },
];

export default function ChatInput() {
  const [isExpanded, setIsExpanded] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [recording, setRecording] = useState(false);

  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  const [value, setValue] = useState("");
  const [selectedTool, setSelectedTool] = useState("Auto");
  const dispatch = useDispatch();

  const { selectedConversation } = useSelector((state) => state.conversation);
  const { message } = useSelector((state) => state.message);

  const handleSendMessage = async () => {
    const prompt = value.trim();

    if (!prompt) return;

    try {
      let conversation = selectedConversation;

      if (!conversation) {
        const conv = await createConversation();

        dispatch(setSelectedConversation(conv));
        dispatch(addConversatons(conv));

        conversation = conv;
      }

      if (conversation.title === "New Chat") {
        await updateConversation({
          id: conversation._id,
          title: prompt,
        });

        dispatch(
          setConvTitle({
            conversationId: conversation._id,
            title: prompt.slice(0, 40),
          }),
        );
      }

      const agentMap = {
        Auto: "chat",
        Chat: "chat",
        Search: "search",
        Coding: "coding",
        PDF: "pdf",
        PPT: "ppt",
        "Image Gen": "vision",
      };

      const payload = {
        prompt: value.trim(),
        conversationId: conversation?._id,
        agent: agentMap[selectedTool] || "chat",
      };
      dispatch(
        addMessage({
          role: "user",
          content: prompt,
        }),
      );

      setValue("");

      const data = await sendMessage(payload, selectedFile);

      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      dispatch(
        addMessage({
          role: "assistant",
          content: data?.response || "No response received.",
          images: data?.images || [],
        }),
      );
    } catch (error) {
      console.error("SEND MESSAGE ERROR:", error);

      alert(
        error.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (selectedTool !== "Image Gen") {
      alert("Please select Image Gen mode to upload an image.");
      e.target.value = "";
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG, PNG and WEBP images are supported.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("Image size must be less than 10 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  };
  // Voice input
  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (recording) {
      recognitionRef.current?.stop();
      setRecording(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      setValue((prev) => prev + transcript);
    };

    recognition.onend = () => setRecording(false);
    recognition.onerror = () => setRecording(false);

    recognitionRef.current = recognition;
    recognition.start();
    setRecording(true);
  };
  return (
    <div className="relative z-20 shrink-0 border-t border-white/10 bg-[#080b14]/95 px-3 py-2 sm:px-5">
      <div className="mx-auto w-full max-w-3xl">
        <div className="rounded-2xl border border-white/10 bg-[#111827] p-3 transition focus-within:border-blue-400/40">
          {/* Tool Selection */}
          <div className="mb-2 flex gap-2 overflow-x-auto whitespace-nowrap hide-scrollbar">
            {tools.map(({ name, icon: Icon }) => (
              <button
                key={name}
                type="button"
                onClick={() => setSelectedTool(name)}
                className={`flex cursor-pointer shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
                  selectedTool === name
                    ? "border-blue-500/50 bg-blue-500/15 text-blue-400"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white"
                }`}
              >
                <Icon size={14} />
                {name}
              </button>
            ))}
          </div>
          {selectedFile && (
            <div className="mb-3 flex items-center gap-3 rounded-xl border border-blue-400/20 bg-blue-500/5 p-3">
              <Image size={20} className="text-cyan-400" />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-white">
                  {selectedFile.name}
                </p>

                <p className="text-xs text-slate-500">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);

                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-red-400"
                title="Remove image"
              >
                <X size={17} />
              </button>
            </div>
          )}
          {/* Text Input */}
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Ask Synaptix AI using ${selectedTool}...`}
            rows={isExpanded ? 5 : 1}
            className={`w-full resize-none bg-transparent p-2 text-sm leading-6 text-white outline-none placeholder:text-slate-500 transition-all ${
              isExpanded ? "min-h-[130px] max-h-64" : "min-h-[42px] max-h-24"
            }`}
          />

          {/* Bottom Toolbar */}
          <div className="flex items-center justify-between border-t border-white/10 pt-2">
            {/* Left Controls */}
            <div className="flex items-center gap-2">
              {/* File Attachment */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Attach file"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <Paperclip size={18} />
              </button>

              {/* Microphone */}
              <button
                type="button"
                onClick={handleVoiceInput}
                title={recording ? "Stop recording" : "Voice input"}
                className={`rounded-lg p-2 transition ${
                  recording
                    ? "bg-red-500/15 text-red-400"
                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Mic size={18} />
              </button>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              {/* Expand / Collapse */}
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? "Collapse composer" : "Expand composer"}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                {isExpanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
              </button>

              {/* Send Button */}
              <button
                type="button"
                onClick={handleSendMessage}
                disabled={!value.trim()}
                className="group flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20 transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send
                  size={18}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            </div>
          </div>
        </div>

        <p className="mt-1.5 text-center text-[10px] text-slate-600">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </div>
  );
}
