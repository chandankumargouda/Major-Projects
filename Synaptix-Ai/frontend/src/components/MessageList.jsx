
import { useState } from "react";

import {
  Search,
  Code2,
  FileText,
  BrainCircuit,
  Zap,
  Bot,
  X,
} from "lucide-react";

import { useSelector } from "react-redux";
import MarkdownRenderer from "./MarkdownRenderer";

const suggestions = [
  {
    title: "Research anything",
    description: "Explore topics with AI research agents.",
    icon: Search,
    color: "text-cyan-300",
    prompt: "Research the latest developments in AI.",
  },
  {
    title: "Build something",
    description: "Write code and create applications.",
    icon: Code2,
    color: "text-violet-300",
    prompt: "Help me build a React application.",
  },
  {
    title: "Analyze data",
    description: "Discover useful insights from data.",
    icon: BrainCircuit,
    color: "text-emerald-300",
    prompt: "Analyze my data and find useful insights.",
  },
  {
    title: "Create content",
    description: "Generate documents and creative content.",
    icon: FileText,
    color: "text-orange-300",
    prompt: "Help me create professional content.",
  },
];

export default function MessageList() {
  const [lightBox, setLightBox] = useState(null);

  const { selectedConversation } = useSelector(
    (state) => state.conversation
  );

  const messages = useSelector(
    (state) => state.message?.message ?? []
  );

  return (
    <section className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto hide-scrollbar">

      {/* Welcome Screen */}
      {messages.length === 0 || !selectedConversation ? (
        <div className="flex min-h-0 w-full flex-1 items-center justify-center overflow-y-auto px-3 py-6 sm:px-5">

          <div className="w-full min-w-0 max-w-3xl">

            {/* Welcome Header */}
            <div className="mb-8 text-center">

              <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-blue-400/20 bg-gradient-to-br from-blue-500/20 to-violet-500/20">
                <BrainCircuit size={32} className="text-cyan-300" />
              </div>

              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
                Intelligent Multi-Agent Platform
              </p>

              <h1 className="break-words text-2xl font-bold sm:text-3xl lg:text-4xl">
                Welcome to{" "}
                <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
                  Synaptix AI
                </span>
              </h1>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-slate-400">
                Your AI-powered workspace where intelligent agents collaborate
                to research, build, analyze and create.
              </p>

            </div>

            {/* Suggestions */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {suggestions.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.title}
                    type="button"
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left transition duration-300 hover:-translate-y-1 hover:border-blue-400/30 hover:bg-white/[0.06]"
                  >
                    <Icon size={23} className={item.color} />

                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.description}
                      </p>
                    </div>

                  </button>
                );
              })}

            </div>

            {/* Footer */}
            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-600">
              <Zap size={13} className="text-blue-400" />
              Powered by intelligent agents
            </div>

          </div>
        </div>

      ) : (

        /* Chat Messages */
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-3 py-6 sm:px-6 sm:py-8">

          {messages.map((msg, index) => {

            const isUser = msg.role === "user";

            const images = Array.isArray(msg.images)
              ? msg.images
              : [];

            return (
              <div
                key={msg._id || msg.id || index}
                className={`flex w-full gap-3 ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >

                {/* AI Avatar */}
                {!isUser && (
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10">
                    <Bot size={19} className="text-cyan-300" />
                  </div>
                )}

                {/* Message Bubble */}
                <div
                  className={`min-w-0 max-w-[88%] break-words sm:max-w-[75%] ${
                    isUser
                      ? "rounded-2xl rounded-br-sm border border-blue-400/20 bg-gradient-to-br from-blue-600/25 to-violet-600/20 px-4 py-3"
                      : "rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.04] px-4 py-3"
                  }`}
                >

                  {/* Message Sender */}
                  <p className="mb-2 text-xs font-semibold text-cyan-300">
                    {isUser ? "You" : "Synaptix AI"}
                  </p>

                  {/* Message Images */}
                  {images.length > 0 && (
                    <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">

                      {images.map((image, imgIndex) => (
                        <img
                          key={imgIndex}
                          loading="lazy"
                          onClick={() => setLightBox(image)}
                          onError={(e) => e.currentTarget.remove()}
                          src={image}
                          alt={`Generated ${imgIndex + 1}`}
                          className="max-h-64 w-full cursor-zoom-in rounded-lg border border-white/10 object-cover transition duration-300 hover:opacity-80"
                        />
                      ))}

                    </div>
                  )}

                  {/* Message Content */}
                  <div className="min-w-0 text-sm leading-7 text-slate-200">

                    <MarkdownRenderer
                      content={
                        typeof msg.content === "string"
                          ? msg.content
                          : msg.content?.response ||
                            JSON.stringify(msg.content ?? "")
                      }
                    />

                  </div>

                </div>

              </div>
            );

          })}

        </div>

      )}

      {/* Image Lightbox */}
      {lightBox && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setLightBox(null)}
        >

          {/* Close Button */}
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white/80 transition hover:bg-white/20 hover:text-white sm:right-6 sm:top-6"
            onClick={(e) => {
              e.stopPropagation();
              setLightBox(null);
            }}
            aria-label="Close image preview"
          >
            <X size={24} />
          </button>

          {/* Preview Image */}
          <img
            src={lightBox}
            alt="Full size preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] rounded-2xl border border-white/10 object-contain shadow-2xl"
          />

        </div>
      )}

    </section>
  );
}
