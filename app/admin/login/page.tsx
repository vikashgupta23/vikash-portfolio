
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { Sun, Moon, ArrowLeft } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const isDark = theme === "dark";

  useEffect(() => {
    const savedTheme = localStorage.getItem("admin-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = isDark ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push("/admin");
  };

  return (
    <main
      className={`relative flex min-h-screen items-center justify-center px-5 py-20 transition-colors ${
        isDark ? "bg-slate-950" : "bg-slate-100"
      }`}
    >
      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className={`absolute right-5 top-5 inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition ${
          isDark
            ? "border-slate-700 bg-slate-900 text-yellow-400 hover:bg-slate-800"
            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-200"
        }`}
      >
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
        {isDark ? "Light Mode" : "Dark Mode"}
      </button>

      <div className="w-full max-w-md">

        {/* Back to Website Button */}
        <Link
          href="/"
          className={`mb-5 inline-flex items-center gap-2 transition ${
            isDark
              ? "text-slate-400 hover:text-cyan-400"
              : "text-slate-600 hover:text-cyan-600"
          }`}
        >
          <ArrowLeft size={18} />
          Back to Website
        </Link>

        {/* Login Card */}
        <div
          className={`w-full rounded-2xl border p-8 shadow-2xl transition-colors ${
            isDark
              ? "border-slate-800 bg-slate-900"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500 text-2xl font-bold text-slate-950">
              VG
            </div>

            <h1
              className={`text-3xl font-bold ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              Admin Login
            </h1>

            <p
              className={`mt-2 ${
                isDark ? "text-slate-400" : "text-slate-600"
              }`}
            >
              Welcome back! Please login to continue.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                className={`mb-2 block text-sm font-medium ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Email Address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className={`w-full rounded-lg border px-4 py-3 outline-none focus:border-cyan-500 ${
                  isDark
                    ? "border-slate-700 bg-slate-800 text-white"
                    : "border-slate-300 bg-white text-slate-900"
                }`}
              />
            </div>

            <div>
              <label
                className={`mb-2 block text-sm font-medium ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Password
              </label>

              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={`w-full rounded-lg border px-4 py-3 outline-none focus:border-cyan-500 ${
                  isDark
                    ? "border-slate-700 bg-slate-800 text-white"
                    : "border-slate-300 bg-white text-slate-900"
                }`}
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-cyan-500 py-3 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login to Dashboard"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            © 2026 Vikash Gupta. Admin Panel.
          </p>
        </div>
      </div>
    </main>
  );
}
