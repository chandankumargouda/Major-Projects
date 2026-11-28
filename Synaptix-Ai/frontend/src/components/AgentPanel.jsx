
import { useState } from "react";
import {
  Bot,
  BrainCircuit,
  Code2,
  Database,
  FileText,
  FlaskConical,
  Plus,
  Search,
  Settings2,
  Sparkles,
  X,
  ChevronRight,
  Activity,
  Check,
} from "lucide-react";

const initialAgents = [
  {
    id: 1,
    name: "Research Agent",
    description: "Finds information and researches complex topics.",
    icon: Search,
    color: "text-cyan-300",
    bg: "bg-cyan-500/10",
    status: "Online",
    enabled: true,
  },
  {
    id: 2,
    name: "Coding Agent",
    description: "Writes, debugs and optimizes your code.",
    icon: Code2,
    color: "text-violet-300",
    bg: "bg-violet-500/10",
    status: "Online",
    enabled: true,
  },
  {
    id: 3,
    name: "Data Agent",
    description: "Analyzes data and generates insights.",
    icon: Database,
    color: "text-emerald-300",
    bg: "bg-emerald-500/10",
    status: "Idle",
    enabled: true,
  },
  {
    id: 4,
    name: "Content Agent",
    description: "Creates documents and creative content.",
    icon: FileText,
    color: "text-orange-300",
    bg: "bg-orange-500/10",
    status: "Idle",
    enabled: true,
  },
  {
    id: 5,
    name: "Analysis Agent",
    description: "Reasons through complex problems.",
    icon: BrainCircuit,
    color: "text-pink-300",
    bg: "bg-pink-500/10",
    status: "Idle",
    enabled: false,
  },
];

export default function AgentPanel({
  open = false,
  onClose = () => {},
  onAgentsChange = () => {},
}) {
  const [agents, setAgents] = useState(initialAgents);
  const [showAddAgent, setShowAddAgent] = useState(false);
  const [newAgentName, setNewAgentName] = useState("");
  const [newAgentDescription, setNewAgentDescription] = useState("");

  const enabledCount = agents.filter(
    (agent) => agent.enabled
  ).length;

  const updateAgents = (updatedAgents) => {
    setAgents(updatedAgents);
    onAgentsChange(
      updatedAgents.filter((agent) => agent.enabled)
    );
  };

  const toggleAgent = (id) => {
    const updated = agents.map((agent) =>
      agent.id === id
        ? { ...agent, enabled: !agent.enabled }
        : agent
    );

    updateAgents(updated);
  };

  const addAgent = () => {
    if (!newAgentName.trim()) return;

    const newAgent = {
      id: Date.now(),
      name: newAgentName.trim(),
      description:
        newAgentDescription.trim() ||
        "Your custom AI agent.",
      icon: FlaskConical,
      color: "text-blue-300",
      bg: "bg-blue-500/10",
      status: "Idle",
      enabled: true,
    };

    updateAgents([...agents, newAgent]);

    setNewAgentName("");
    setNewAgentDescription("");
    setShowAddAgent(false);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <button
          onClick={onClose}
          aria-label="Close agent panel"
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm xl:hidden"
        />
      )}

      {/* Right Agent Panel */}
      <aside
        className={`
          fixed inset-y-0 right-0 z-50
          flex w-[min(88vw,340px)] shrink-0
          flex-col border-l border-white/[0.08]
          bg-[#0b0f1a]/95 px-5 py-5
          shadow-[-12px_0_50px_rgba(0,0,0,.3)]
          backdrop-blur-2xl
          transition-transform duration-500
          ease-[cubic-bezier(.2,.8,.2,1)]
          xl:static xl:z-auto xl:w-[310px]
          xl:translate-x-0 xl:bg-[#0b0f1a]/60
          xl:shadow-none
          ${open ? "translate-x-0" : "translate-x-full"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-white">
                AI Agents
              </h2>

              <span className="rounded-md border border-blue-400/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-medium text-blue-300">
                {agents.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Manage your AI workforce
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close agent panel"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white xl:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Agent Summary */}
        <div className="mt-7 rounded-2xl border border-blue-400/15 bg-gradient-to-br from-blue-500/[0.12] to-violet-500/[0.07] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-500/15">
                <Sparkles
                  size={19}
                  className="text-cyan-300"
                />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-300">
                  Active Workforce
                </p>
                <p className="mt-0.5 text-lg font-bold text-white">
                  {enabledCount}
                  <span className="ml-1 text-xs font-normal text-slate-500">
                    / {agents.length} agents
                  </span>
                </p>
              </div>
            </div>

            <Activity
              size={20}
              className="text-cyan-300"
            />
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-300 transition-all duration-700"
              style={{
                width: `${
                  agents.length
                    ? (enabledCount / agents.length) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        {/* Agent List Header */}
        <div className="mt-7 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">
              Your Agents
            </h3>
            <p className="mt-1 text-[11px] text-slate-500">
              Select agents for your tasks
            </p>
          </div>

          <button
            onClick={() => setShowAddAgent(!showAddAgent)}
            className="flex items-center gap-1.5 rounded-xl border border-blue-400/20 bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-300 transition-all duration-300 hover:border-blue-400/50 hover:bg-blue-500/20 hover:text-white"
          >
            <Plus size={14} />
            Add
          </button>
        </div>

        {/* Add Agent Form */}
        {showAddAgent && (
          <div className="mt-4 animate-[fadeIn_.3s_ease-out] rounded-2xl border border-blue-400/20 bg-blue-500/[0.05] p-3">
            <p className="mb-3 text-sm font-medium text-white">
              Create Custom Agent
            </p>

            <input
              value={newAgentName}
              onChange={(e) =>
                setNewAgentName(e.target.value)
              }
              placeholder="Agent name"
              className="mb-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-xs text-white outline-none transition focus:border-blue-400/50"
            />

            <input
              value={newAgentDescription}
              onChange={(e) =>
                setNewAgentDescription(e.target.value)
              }
              placeholder="Agent description"
              className="w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-xs text-white outline-none transition focus:border-blue-400/50"
            />

            <div className="mt-3 flex gap-2">
              <button
                onClick={addAgent}
                disabled={!newAgentName.trim()}
                className="flex-1 rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-40"
              >
                Create Agent
              </button>

              <button
                onClick={() => setShowAddAgent(false)}
                className="rounded-xl border border-white/10 px-3 text-xs text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Agents */}
<div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1 hide-scrollbar">          {agents.map((agent) => {
            const Icon = agent.icon;

            return (
              <div
                key={agent.id}
                className={`group rounded-2xl border p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(0,0,0,.18)] ${
                  agent.enabled
                    ? "border-white/[0.09] bg-white/[0.025] hover:border-blue-400/30 hover:bg-white/[0.045]"
                    : "border-white/[0.04] bg-white/[0.01] opacity-60"
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Agent Icon */}
                  <div
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${agent.bg} transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon
                      size={19}
                      className={agent.color}
                    />
                  </div>

                  {/* Agent Information */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="truncate text-xs font-semibold text-slate-200">
                        {agent.name}
                      </h4>

                      <button
                        onClick={() => toggleAgent(agent.id)}
                        aria-label={`${
                          agent.enabled ? "Disable" : "Enable"
                        } ${agent.name}`}
                        aria-pressed={agent.enabled}
                        className={`relative h-[18px] w-8 shrink-0 rounded-full transition-colors duration-300 ${
                          agent.enabled
                            ? "bg-blue-500"
                            : "bg-slate-700"
                        }`}
                      >
                        <span
                          className={`absolute top-[3px] h-3 w-3 rounded-full bg-white shadow-sm transition-all duration-300 ${
                            agent.enabled
                              ? "left-[17px]"
                              : "left-[3px]"
                          }`}
                        />
                      </button>
                    </div>

                    <p className="mt-1.5 text-[11px] leading-5 text-slate-500">
                      {agent.description}
                    </p>

                    <div className="mt-2 flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          agent.status === "Online"
                            ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                            : "bg-slate-600"
                        }`}
                      />

                      <span className="text-[10px] text-slate-500">
                        {agent.enabled
                          ? agent.status
                          : "Disabled"}
                      </span>

                      {agent.enabled && (
                        <span className="ml-auto flex items-center gap-1 text-[10px] text-cyan-400">
                          <Check size={11} />
                          Enabled
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Manage Section */}
        <div className="mt-5 border-t border-white/[0.08] pt-4">
          <button className="group flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.025] p-3 transition-all duration-300 hover:border-blue-400/30 hover:bg-blue-500/[0.07]">
            <div className="flex items-center gap-2.5">
              <Settings2
                size={17}
                className="text-slate-400 transition-colors group-hover:text-cyan-300"
              />

              <span className="text-xs font-medium text-slate-300 group-hover:text-white">
                Manage Agents
              </span>
            </div>

            <ChevronRight
              size={16}
              className="text-slate-500 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white"
            />
          </button>

          <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-slate-600">
            <Bot size={13} />
            <span>Synaptix Multi-Agent System</span>
          </div>
        </div>
      </aside>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
}
