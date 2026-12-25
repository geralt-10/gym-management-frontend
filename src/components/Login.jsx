import { useState } from "react";
import { authApi, setToken } from "../services/api";

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email aur password dono bharo.");
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.login({
        email: email.trim(),
        password,
      });

      const token =
        res?.data?.token || res?.data?.accessToken || res?.token;

      if (!token) {
        throw new Error("Login response mein token nahi mila.");
      }

      setToken(token);
      localStorage.removeItem("gym_os_admin_auth");
      onLoginSuccess?.(res.data);
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800/90 bg-zinc-950/85 backdrop-blur-md p-7 shadow-2xl">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            GYM OS
          </p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">
            Admin Login
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Members, attendance, aur renewals manage karne ke liye sign in karo.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gymos.local"
              autoComplete="email"
              className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-4 py-2.5 pr-16 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-white text-black font-medium py-2.5 text-sm hover:bg-zinc-200 transition disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}