import { useState } from "react";
import { authApi, setToken } from "../services/api";

export default function LoginScreen({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await authApi.login({ email, password });
      const token = res?.data?.token || res?.data?.accessToken || res?.token;

      if (!token) {
        throw new Error("Login response mein token nahi mila");
      }

      setToken(token);
      onSuccess?.(res.data);
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4"
      >
        <h1 className="text-xl font-semibold">GYM OS Admin Login</h1>

        {error && (
          <p className="text-sm text-red-400 bg-red-950/50 border border-red-800/50 rounded p-2">
            {error}
          </p>
        )}

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full px-3 py-2 rounded bg-neutral-950 border border-neutral-700"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full px-3 py-2 rounded bg-neutral-950 border border-neutral-700"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 rounded bg-white text-black font-medium disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>
    </div>
  );
}