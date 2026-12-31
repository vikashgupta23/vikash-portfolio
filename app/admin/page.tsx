
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import {
  LogOut,
  FolderKanban,
  Award,
  Code,
  BriefcaseBusiness,
  Trophy,
  FileText,
  Sun,
  Moon,
} from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [checking, setChecking] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const savedTheme = localStorage.getItem("admin-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
  };

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      setEmail(user.email ?? "");
      setChecking(false);
    };

    checkUser();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  };

  const isDark = theme === "dark";

  if (checking) {
    return (
      <div className={`flex min-h-screen items-center justify-center ${
        isDark ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-900"
      }`}>
        Checking Admin Access...
      </div>
    );
  }

  const cardClass = isDark
    ? "border-slate-800 bg-slate-900 hover:border-cyan-500"
    : "border-slate-200 bg-white hover:border-cyan-500 shadow-sm";

  const mutedText = isDark ? "text-slate-400" : "text-slate-600";

  return (
    <main className={`min-h-screen transition-colors duration-300 ${
      isDark
        ? "bg-slate-950 text-white"
        : "bg-slate-100 text-slate-900"
    }`}>
      <header className={`flex flex-wrap items-center justify-between gap-4 border-b px-6 py-5 md:px-10 ${
        isDark ? "border-slate-800" : "border-slate-200"
      }`}>
        <div>
          <h1 className="text-2xl font-bold text-cyan-500">
            VG Admin Panel
          </h1>

          <p className={`mt-1 text-sm ${mutedText}`}>
            Portfolio Management Dashboard
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={toggleTheme}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2 transition ${
              isDark
                ? "border-slate-700 text-yellow-400 hover:bg-slate-800"
                : "border-slate-300 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
            {isDark ? "Light Mode" : "Dark Mode"}
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-red-400 transition hover:bg-red-500/10"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <p className={mutedText}>Welcome back,</p>

        <h2 className="mt-2 text-3xl font-bold">
          {email}
        </h2>

        <p className={`mt-3 ${mutedText}`}>
          Manage your portfolio content from one place.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Projects",
              icon: FolderKanban,
              description: "Manage your portfolio projects",
              link: "/admin/projects",
            },
            {
              title: "Skills",
              icon: Code,
              description: "Manage your technical skills",
              link: "/admin/skills",
            },
            {
              title: "Certifications",
              icon: Award,
              description: "Manage your certificates",
              link: "/admin/certifications",
            },
            {
              title: "My Journey",
              icon: BriefcaseBusiness,
              description: "Manage your education and experience",
              link: "/admin/journey",
            },
            {
              title: "Achievements & Activities",
              icon: Trophy,
              description: "Manage your achievements and activities",
              link: "/admin/achievements",
            },
            {
              title: "Resume Manager",
              icon: FileText,
              description: "Update your Google Drive resume link",
              link: "/admin/resume",
            },
          ].map((item) => (
            <Link
              key={item.title}
              href={item.link}
              className={`block rounded-2xl border p-7 transition hover:-translate-y-1 ${cardClass}`}
            >
              <item.icon
                size={32}
                className="text-cyan-500"
              />

              <h3 className="mt-5 text-xl font-bold">
                {item.title}
              </h3>

              <p className={`mt-2 text-sm ${mutedText}`}>
                {item.description}
              </p>

              <p className="mt-5 text-sm font-semibold text-cyan-500">
                Manage Now →
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
