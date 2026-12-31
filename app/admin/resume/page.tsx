
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import {
  FileText,
  Save,
  ExternalLink,
  ArrowLeft,
  Sun,
  Moon,
} from "lucide-react";
import Link from "next/link";

export default function ResumeManager() {
  const router = useRouter();

  const [resumeUrl, setResumeUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const isDark = theme === "dark";

  useEffect(() => {
    const savedTheme = localStorage.getItem("admin-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }

    checkAdmin();
  }, []);

  function toggleTheme() {
    const newTheme = isDark ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
  }

  async function checkAdmin() {
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      router.replace("/admin/login");
      return;
    }

    if (data.user.email !== "vikashgupta23@navgurukul.org") {
      router.replace("/admin/login");
      return;
    }

    await fetchResume();
  }

  async function fetchResume() {
    const { data, error } = await supabase
      .from("resume_settings")
      .select("resume_url")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      setMessage("Resume link load nahi ho paya.");
    } else if (data) {
      setResumeUrl(data.resume_url);
    }

    setLoading(false);
  }

  async function saveResume() {
    if (!resumeUrl.trim()) {
      setMessage("Please Google Drive Resume Link enter karein.");
      return;
    }

    if (!resumeUrl.startsWith("https://drive.google.com/")) {
      setMessage("Please valid Google Drive link enter karein.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("resume_settings")
      .upsert(
        {
          id: 1,
          resume_url: resumeUrl.trim(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      setMessage("Error: " + error.message);
    } else {
      setMessage("Resume link successfully saved!");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <div
        className={`flex min-h-screen items-center justify-center transition-colors ${
          isDark
            ? "bg-slate-950 text-white"
            : "bg-slate-100 text-slate-900"
        }`}
      >
        Loading Resume Manager...
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen p-6 transition-colors md:p-10 ${
        isDark
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-3xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/admin"
            className={`inline-flex items-center gap-2 ${
              isDark
                ? "text-slate-400 hover:text-cyan-400"
                : "text-slate-600 hover:text-cyan-600"
            }`}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <button
            onClick={toggleTheme}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition ${
              isDark
                ? "border-slate-700 bg-slate-900 text-yellow-400 hover:bg-slate-800"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-200"
            }`}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
            {isDark ? "Light Mode" : "Dark Mode"}
          </button>
        </div>

        <div
          className={`rounded-2xl border p-6 md:p-8 ${
            isDark
              ? "border-slate-800 bg-slate-900"
              : "border-slate-200 bg-white shadow-sm"
          }`}
        >
          <div className="mb-6 flex items-center gap-4">
            <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-500">
              <FileText size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold">Resume Manager</h1>
              <p
                className={`text-sm ${
                  isDark ? "text-slate-400" : "text-slate-600"
                }`}
              >
                Manage your portfolio resume link
              </p>
            </div>
          </div>

          <label
            className={`mb-2 block text-sm font-medium ${
              isDark ? "text-slate-300" : "text-slate-700"
            }`}
          >
            Google Drive Resume Link
          </label>

          <input
            type="url"
            value={resumeUrl}
            onChange={(e) => setResumeUrl(e.target.value)}
            placeholder="https://drive.google.com/file/d/..."
            className={`w-full rounded-xl border px-4 py-3 outline-none focus:border-cyan-400 ${
              isDark
                ? "border-slate-700 bg-slate-950 text-white"
                : "border-slate-300 bg-white text-slate-900"
            }`}
          />

          <p
            className={`mt-2 text-xs ${
              isDark ? "text-slate-500" : "text-slate-500"
            }`}
          >
            Google Drive mein General Access ko Anyone with the link - Viewer rakhein.
          </p>

          <button
            onClick={saveResume}
            disabled={saving}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Resume Link"}
          </button>

          {message && (
            <p
              className={`mt-4 break-words text-sm ${
                message.startsWith("Error") ||
                message.includes("nahi") ||
                message.includes("valid")
                  ? "text-red-500"
                  : "text-cyan-500"
              }`}
            >
              {message}
            </p>
          )}

          {resumeUrl && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-cyan-500 hover:text-cyan-400"
            >
              <ExternalLink size={17} />
              Preview Current Resume
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
