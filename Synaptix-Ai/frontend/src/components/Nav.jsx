
import { useState } from "react";
import {
  Command,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { useSelector } from "react-redux";

const models = [
  "Synaptix Auto",
  "Synaptix Pro",
  "Synaptix Reasoning",
];

export default function Nav() {
  const [modelOpen, setModelOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState("Synaptix Auto");

  const { selectedConversation } = useSelector(
    (state) => state.conversation
  );

  const { message } = useSelector(
    (state) => state.message
  );

  return (
    <header className="relative z-20 flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-3 sm:px-5">

      {/* Left Section */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10"
        >
          <Command size={19} />
        </button>

        <div>
          <h2 className="text-sm font-semibold text-white">
            {selectedConversation?.title || "New Chat"}
          </h2>

          <p className="hidden text-xs text-slate-500 sm:block">
            {message?.length ?? 0} Messages
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2">

        

        {/* Model Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setModelOpen(!modelOpen)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-xs text-slate-300 transition hover:bg-white/10 sm:px-3 sm:text-sm"
          >
            <Sparkles size={15} className="text-cyan-300" />

            <span className="max-w-[105px] truncate sm:max-w-none">
              {selectedModel}
            </span>

            <ChevronDown
              size={14}
              className={`transition-transform ${
                modelOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {modelOpen && (
            <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-white/10 bg-[#111827] p-2 shadow-xl">
              {models.map((model) => (
                <button
                  key={model}
                  type="button"
                  onClick={() => {
                    setSelectedModel(model);
                    setModelOpen(false);
                  }}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm transition hover:bg-white/10 ${
                    selectedModel === model
                      ? "bg-blue-500/10 text-blue-400"
                      : "text-slate-300"
                  }`}
                >
                  {model}
                </button>
              ))}
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
