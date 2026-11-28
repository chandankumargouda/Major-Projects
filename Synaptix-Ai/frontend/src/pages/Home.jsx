
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../../utils/firebase";
import api from "../../utils/axios";

import { FcGoogle } from "react-icons/fc";
import { useDispatch, useSelector } from "react-redux";

import { setUserData } from "../redux/userSlice";

import Sidebar from "../components/Sidebar";
import ChatArea from "../components/ChatArea";
import AgentPanel from "../components/AgentPanel";

const Home = () => {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  // Google Login
  const googleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();

      const { data } = await api.post("/api/auth/login", {
        token,
      });

      dispatch(setUserData(data));

    } catch (error) {
      console.error(
        "Google authentication failed:",
        error.response?.data || error.message
      );
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#05060a] p-2">

      {/* Background Glow */}
      <div className="pointer-events-none fixed left-1/4 top-1/4 h-72 w-72 rounded-full bg-blue-600/10 blur-[120px]" />

      <div className="pointer-events-none fixed bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-purple-600/10 blur-[120px]" />

      {/* Dashboard */}
      {userData ? (
        <div className="relative mx-auto flex h-dvh w-full max-w-[1800px] overflow-hidden bg-[#080b14] sm:h-[calc(100dvh-24px)] sm:rounded-2xl sm:border sm:border-white/10">

          <Sidebar />

          <ChatArea />

          <AgentPanel />

        </div>
      ) : (

        /* Login Card */
        <div className="relative z-10 flex min-h-[calc(100vh-32px)] items-center justify-center">

          <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-[#293448] bg-[#11141d] px-7 py-9 text-center shadow-[0_8px_40px_rgba(0,0,0,0.5),0_0_25px_rgba(37,99,235,0.08)] transition-all duration-300 hover:border-blue-500/40 sm:px-9">

            <img
              src="/SynaptixAi-Logo.png"
              alt="Synaptix AI"
              className="mb-5 h-auto w-48 object-contain transition-transform duration-300 hover:scale-105"
            />

            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Welcome Back
            </h1>

            <p className="mb-8 mt-2 text-sm text-gray-400">
              Sign in to continue to your workspace
            </p>

            <button
              onClick={googleLogin}
              className="flex w-full max-w-[280px] items-center justify-center gap-3 rounded-lg bg-white px-5 py-3 text-sm font-medium text-[#202124] transition-all duration-200 hover:-translate-y-0.5 hover:bg-gray-100 hover:shadow-[0_0_22px_rgba(0,145,255,0.3)] active:scale-[0.96]"
            >
              <FcGoogle size={20} />
              Continue with Google
            </button>

            <p className="mt-7 text-xs text-gray-500">
              Secure access powered by Google
            </p>

          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
