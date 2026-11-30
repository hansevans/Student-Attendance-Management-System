
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import api from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const data = response.data;

      if (!data.success || !data.user) {
        setMessage(data.message || "Login failed.");
        return;
      }

      const user = data.user;

      // Ensure the backend returns a JWT token.
      if (!data.token) {
        setMessage(
          "Login succeeded but no authentication token was received. Contact the system administrator."
        );
        return;
      }

      // Supported user roles and destinations.
      const destinations: Record<string, string> = {
        super_admin: "/superadmin/dashboard",
        admin: "/dashboard",
        lecturer: "/lecturer/dashboard",
      };

      const destination = destinations[user.role];

      if (!destination) {
        setMessage("Unknown user role. Please contact the system administrator.");
        return;
      }

      // Save authentication session.
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(user));

      console.log("LOGIN SUCCESS:", {
        email: user.email,
        role: user.role,
        tokenReceived: true,
      });

      navigate(destination, { replace: true });

    } catch (error) {
      console.error("LOGIN ERROR:", error);

      if (axios.isAxiosError(error)) {
        if (error.response) {
          setMessage(
            error.response.data?.message || "Login failed."
          );
        } else {
          setMessage(
            "Cannot connect to server. Check your connection."
          );
        }
      } else {
        setMessage("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08152e] px-4 py-8 relative overflow-hidden">

      <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] bg-white rounded-3xl overflow-hidden shadow-2xl">

        {/* Branding */}
        <div className="hidden lg:flex flex-col justify-between relative min-h-[620px] p-10 text-white bg-gradient-to-br from-[#102b59] via-[#164b91] to-[#087eaa] overflow-hidden">

          <div className="absolute inset-0 bg-gradient-to-br from-[#08152e]/80 via-[#123b72]/65 to-[#087eaa]/65" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-2xl font-bold">
              S
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-wide">SAMS</h1>
              <p className="text-blue-100 text-xs tracking-widest uppercase">
                Smart Attendance Management
              </p>
            </div>
          </div>

          <div className="relative z-10 max-w-md">
            <p className="text-cyan-300 font-semibold uppercase tracking-[0.2em] text-sm mb-4">
              Smarter Campus Management
            </p>

            <h2 className="text-4xl font-bold leading-tight mb-6">
              Attendance made
              <span className="text-cyan-300"> simple.</span>
            </h2>

            <p className="text-blue-100 text-lg leading-relaxed">
              A smarter way to manage student attendance,
              support lecturers, and keep academic records
              organized.
            </p>

            <div className="mt-10 flex gap-3 items-center">
              <div className="h-1 w-12 rounded-full bg-cyan-300" />
              <div className="h-1 w-5 rounded-full bg-white/40" />
              <div className="h-1 w-5 rounded-full bg-white/40" />
            </div>
          </div>

          <div className="relative z-10 border-t border-white/20 pt-6">
            <p className="text-sm text-blue-100">
              The Kabete National Polytechnic
            </p>
            <p className="text-xs text-blue-200/70 mt-1">
              Electrical and Electronics Engineering Department
            </p>
          </div>
        </div>

        {/* Login form */}
        <div className="flex items-center justify-center p-5 sm:p-8 lg:p-9 bg-white">
          <div className="w-full max-w-sm">

            <div className="lg:hidden mb-8 text-center">
              <img
                src="/sams-logo.png"
                alt="SAMS Logo"
                className="w-32 h-32 object-contain mx-auto mb-2"
              />

              <h1 className="text-2xl font-bold text-[#10264b]">SAMS</h1>

              <p className="text-gray-500 text-xs tracking-wider uppercase mt-1">
                Smart Attendance Management
              </p>
            </div>

            <div className="mb-7">
              <p className="text-blue-600 font-semibold text-sm mb-2">
                WELCOME BACK
              </p>

              <h2 className="text-3xl font-bold text-[#10264b]">
                Sign in to SAMS
              </h2>

              <p className="text-gray-500 mt-3 leading-relaxed text-sm">
                Enter your account details to access your
                attendance management dashboard.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:bg-white"
                />
              </div>

              {message && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-800 hover:to-blue-700 text-white font-semibold shadow-lg shadow-blue-700/20 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mt-8 pt-5 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-400">
                SAMS · Smart Attendance Management System
              </p>

              <p className="text-xs text-gray-400 mt-2">
                The Kabete National Polytechnic
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
