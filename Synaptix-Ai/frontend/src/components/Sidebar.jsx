import { useState, useEffect } from "react";

import {
  MessageSquarePlus,
  MessageSquare,
  Bot,
  Workflow,
  FolderKanban,
  Activity,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  SquarePen,
  LogIn,
} from "lucide-react";

import { getConversations } from "../featues/getConversations";
import { useDispatch, useSelector } from "react-redux";
import {
  addConversatons,
  setConversations,
  setSelectedConversation,
} from "../redux/conversationSlice";
import { createConversation } from "../featues/createConversation";
import { setUserData } from "../redux/userSlice";
import { logOut } from "../featues/logOut";

function Sidebar() {
  const [isMobile, setIsMobile] = useState(
  window.innerWidth < 768
);
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 768);
  const [imageError, setImageError] = useState(false);
  const dispatch = useDispatch();
  const { conversations, selectedConversation } = useSelector(
    (state) => state.conversation,
  );
  const { userData } = useSelector((state) => state.user);

  useEffect(() => {
  const getConv = async () => {
    try {
      const data = await getConversations();
      dispatch(setConversations(data || []));
    } catch (error) {
      console.log("Conversation fetching error:", error);
    }
  };
  getConv();

  const handleResize = () => {
    setIsMobile(window.innerWidth < 768);
    setCollapsed(window.innerWidth < 768);
  };

  window.addEventListener("resize", handleResize);

  return () => {
    window.removeEventListener("resize", handleResize);
  };
}, [dispatch, userData?._id]);

  const handleCreateConversation = async () => {
  try {
    const data = await createConversation();

    console.log("CREATE CONVERSATION:", data);

    const newConversation =
      data?.conversation || data?.data || data;

    if (!newConversation?._id) {
      console.error("Invalid conversation response:", data);
      return;
    }

    dispatch(addConversatons(newConversation));
    dispatch(setSelectedConversation(newConversation));

  } catch (error) {
    console.error("Create conversation error:", error);
  }
};
  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-r border-white/10 bg-[#080b14] p-3 transition-all duration-300 ${
        collapsed ? "w-[65px]" : "w-[250px]"
      }`}
    >
      {/* TOP HEADER */}
      <div className="flex items-center justify-between gap-2 px-1 py-2">
        {!collapsed && (
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-[16px] font-bold tracking-tight text-white">
              <img src="/SynaptixAi-Logo.png" alt="" />
            </span>

            <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 text-[9px] font-medium text-violet-300">
              Free
            </span>
          </div>
        )}

        {collapsed && (
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-sm font-bold text-white">
            S
          </div>
        )}

        {/* Edit / New Chat Icon */}
        {!collapsed && (
          <button
            onClick={()=>dispatch(setSelectedConversation(null))}
            title="New conversation"
            className="rounded-lg p-2 text-slate-400 transition-all duration-300 hover:bg-white/10 hover:text-white"
          >
            <SquarePen size={17} />
          </button>
        )}

        {/* Collapse Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="rounded-lg p-2 text-slate-400 transition-all duration-300 hover:bg-white/10 hover:text-white"
        >
          {collapsed ? (
            <PanelLeftOpen size={19} />
          ) : (
            <PanelLeftClose size={19} />
          )}
        </button>
      </div>

      {/* NEW CHAT BUTTON */}
      <button
        onClick={()=>dispatch(setSelectedConversation(null))}
        title="New Chat"
        className={`mt-5 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 py-3 text-sm font-medium text-white shadow-lg shadow-violet-500/10 transition-all duration-300 hover:scale-[1.02] hover:shadow-violet-500/25 active:scale-95 ${
          collapsed ? "px-2" : "px-4"
        }`}
      >
        <MessageSquarePlus size={18} />

        {!collapsed && <span>New Chat</span>}
      </button>

      {/* NAVIGATION */}

      <nav className="mt-7 flex flex-col gap-2">

  {/* Show navigation buttons when no conversations OR on mobile */}
  {conversations.length === 0 || isMobile ? (
    <>
      {conversations.length === 0 && !collapsed && (
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          No recent conversations
        </p>
      )}

      {/* Agents */}
      <button className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition-all hover:bg-white/10 hover:text-white ${collapsed ? "justify-center" : ""}`}>
        <Bot size={19} />
        {!collapsed && <span>Agents</span>}
      </button>

      {/* Workflows */}
      <button className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition-all hover:bg-white/10 hover:text-white ${collapsed ? "justify-center" : ""}`}>
        <Workflow size={19} />
        {!collapsed && <span>Workflows</span>}
      </button>

      {/* Projects */}
      <button className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition-all hover:bg-white/10 hover:text-white ${collapsed ? "justify-center" : ""}`}>
        <FolderKanban size={19} />
        {!collapsed && <span>Projects</span>}
      </button>

      {/* Activity */}
      <button className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition-all hover:bg-white/10 hover:text-white ${collapsed ? "justify-center" : ""}`}>
        <Activity size={19} />
        {!collapsed && <span>Activity</span>}
      </button>

      {/* Settings */}
      <button className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition-all hover:bg-white/10 hover:text-white ${collapsed ? "justify-center" : ""}`}>
        <Settings size={19} />
        {!collapsed && <span>Settings</span>}
      </button>
    </>
  ) : (
    /* Recent Conversations */
    <div className="flex flex-col gap-1.5">

      {!collapsed && (
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Recent Conversations
        </p>
      )}

      {(conversations || [])
  .filter((conv) => conv && conv._id)
  .map((conv, i) => {
    const isActive =
      selectedConversation?._id === conv._id;

    return (
      <button
        key={conv._id}
        onClick={() => dispatch(setSelectedConversation(conv))}
        title={conv.title || "New Chat"}
        className={`group flex items-center gap-2.5 rounded-[10px] border px-3 py-2.5 text-left transition-all duration-150  ${
          isActive
            ? "border-indigo-500/10 bg-indigo-500/10"
            : "border-transparent bg-transparent hover:bg-white/[0.05]"
        } ${collapsed ? "justify-center" : ""}`}
      >
        <div
          className={`flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-lg ${
            isActive
              ? "bg-indigo-500/15 text-indigo-400"
              : "bg-white/[0.05] text-slate-500 group-hover:text-slate-300"
          }`}
        >
          <MessageSquare size={14} />
        </div>

        {!collapsed && (
          <span
            className={`truncate text-[13px] font-medium ${
              isActive
                ? "text-indigo-300"
                : "text-slate-400 group-hover:text-slate-200"
            }`}
          >
            {conv.title || "New Chat"}
          </span>
        )}
      </button>
    );
  })}
    </div>
  )}

</nav>
      {/* USER PROFILE */}
      <div className="mt-auto border-t border-white/10 pt-4">
        {userData ? (
          /* Logged-in User */
          <div
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.05] ${
              collapsed ? "justify-center" : ""
            }`}
          >
            {/* User Avatar */}
            <div className="relative shrink-0">
              {userData?.avatar && !imageError ? (
                <img
                  src={userData.avatar}
                  alt="User"
                  onError={() => setImageError(true)}
                  className="h-9 w-9 rounded-[10px] border border-indigo-500/25 object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-blue-500 to-violet-600 text-sm font-semibold text-white">
                  {userData?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}
            </div>

            {!collapsed && (
              <>
                {/* User Details */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">
                    {userData?.name || "User"}
                  </p>

                  <p className="truncate text-xs text-slate-500">
                    {userData?.plan || "Free Plan"}
                  </p>
                </div>

                {/* Logout */}
                <button
                  title="Logout"
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-white"
                  onClick={() => {
                    (logOut(), dispatch(setUserData(null)));
                  }}
                >
                  <LogOut size={16} />
                </button>
              </>
            )}
          </div>
        ) : (
          /* Guest User */
          <button
            className={`flex w-full items-center gap-3 rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-3 py-2.5 text-sm font-medium text-indigo-300 transition-all hover:border-indigo-500/40 hover:bg-indigo-500/20 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogIn size={18} />
            {!collapsed && <span>Login to Synaptix AI</span>}
          </button>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
