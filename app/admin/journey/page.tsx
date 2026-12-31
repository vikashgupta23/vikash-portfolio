
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  GraduationCap,
  BriefcaseBusiness,
  Save,
  X,
  CheckCircle2,
  Sun,
  Moon,
} from "lucide-react";

type Journey = {
  id: number;
  type: string;
  title: string;
  organization: string;
  duration: string | null;
  description: string;
  sort_order: number;
  is_current: boolean;
};

const emptyForm = {
  type: "Education",
  title: "",
  organization: "",
  duration: "",
  description: "",
  sort_order: 0,
  is_current: false,
};

export default function JourneyManagement() {
  const router = useRouter();

  const [journey, setJourney] = useState<Journey[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const isDark = theme === "dark";

  useEffect(() => {
    const savedTheme = localStorage.getItem("admin-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }

    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      if (user.email !== "vikashgupta23@navgurukul.org") {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      fetchJourney();
    };

    checkUser();
  }, [router]);

  const toggleTheme = () => {
    const newTheme = isDark ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
  };

  const fetchJourney = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("journey")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setJourney(data || []);
    }

    setLoading(false);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "sort_order" ? Number(value) : value,
    }));
  };

  const handleCurrentChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm((prev) => ({
      ...prev,
      is_current: e.target.checked,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      ...form,
      duration: form.duration || null,
    };

    const result = editingId
      ? await supabase
          .from("journey")
          .update(payload)
          .eq("id", editingId)
      : await supabase.from("journey").insert([payload]);

    if (result.error) {
      setError(result.error.message);
    } else {
      resetForm();
      await fetchJourney();
    }

    setSaving(false);
  };

  const handleEdit = (item: Journey) => {
    setForm({
      type: item.type,
      title: item.title,
      organization: item.organization,
      duration: item.duration || "",
      description: item.description,
      sort_order: item.sort_order || 0,
      is_current: item.is_current ?? false,
    });

    setEditingId(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this journey entry?"
      )
    ) {
      return;
    }

    const { error } = await supabase
      .from("journey")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      await fetchJourney();
    }
  };

  const inputClass = `w-full rounded-lg border px-4 py-3 outline-none focus:border-cyan-500 ${
    isDark
      ? "border-slate-700 bg-slate-950 text-white"
      : "border-slate-300 bg-white text-slate-900"
  }`;

  const labelClass = `mb-2 block text-sm ${
    isDark ? "text-slate-300" : "text-slate-700"
  }`;

  return (
    <main
      className={`min-h-screen px-5 py-10 transition-colors md:px-10 ${
        isDark
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-5xl">

        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="mb-4 inline-flex items-center gap-2 text-sm text-cyan-500 hover:text-cyan-400"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold">
              My Journey<span className="text-cyan-500">.</span>
            </h1>

            <p className={`mt-2 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
              Manage your education, projects and practical experience.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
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
        </header>

        {/* Add / Edit Form */}
        <section
          className={`mb-10 rounded-2xl border p-6 md:p-8 ${
            isDark
              ? "border-slate-800 bg-slate-900"
              : "border-slate-200 bg-white shadow-sm"
          }`}
        >
          <h2 className="mb-6 flex items-center gap-2 text-xl font-bold">
            {editingId ? <Pencil size={20} /> : <Plus size={20} />}
            {editingId ? "Edit Journey Entry" : "Add New Journey Entry"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className={labelClass}>Category</label>

              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Education">Education</option>
                <option value="Personal Project">Personal Project</option>
                <option value="Work Experience">Work Experience</option>
                <option value="Internship">Internship</option>
                <option value="Practical Experience">Practical Experience</option>
                <option value="Experience">Experience (Old Entries)</option>
              </select>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Title</label>

                <input
                  required
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. School of Programming / Portfolio Website"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Organization</label>

                <input
                  required
                  name="organization"
                  value={form.organization}
                  onChange={handleChange}
                  placeholder="e.g. NavGurukul / Personal Project"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Duration</label>

                <input
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  placeholder="e.g. 2025 - Present"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Display Order</label>

                <input
                  type="number"
                  name="sort_order"
                  value={form.sort_order}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Currently Pursuing */}
            <div
              className={`rounded-xl border p-4 ${
                isDark
                  ? "border-cyan-500/20 bg-cyan-500/5"
                  : "border-cyan-200 bg-cyan-50"
              }`}
            >
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.is_current}
                  onChange={handleCurrentChange}
                  className="mt-1 h-5 w-5 accent-cyan-500"
                />

                <span>
                  <span className="block font-semibold">
                    Currently Pursuing / Currently Working
                  </span>

                  <span className={`mt-1 block text-sm ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                    Tick this if your education, project or experience is currently ongoing.
                  </span>
                </span>
              </label>
            </div>

            <div>
              <label className={labelClass}>Description</label>

              <textarea
                required
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Write about your learning, project or experience..."
                className={inputClass}
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
              >
                <Save size={18} />
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Entry"
                    : "Add Entry"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className={`flex items-center gap-2 rounded-lg border px-6 py-3 ${
                    isDark
                      ? "border-slate-700 hover:bg-slate-800"
                      : "border-slate-300 hover:bg-slate-200"
                  }`}
                >
                  <X size={18} />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Journey Entries */}
        <section>
          <h2 className="mb-6 text-2xl font-bold">
            Your Journey Entries ({journey.length})
          </h2>

          {loading ? (
            <p className={isDark ? "text-slate-400" : "text-slate-600"}>
              Loading journey...
            </p>
          ) : journey.length === 0 ? (
            <div
              className={`rounded-2xl border border-dashed p-10 text-center ${
                isDark
                  ? "border-slate-700 text-slate-400"
                  : "border-slate-300 text-slate-600"
              }`}
            >
              No journey entries yet. Add your first entry above.
            </div>
          ) : (
            <div className="space-y-4">
              {journey.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-6 ${
                    isDark
                      ? "border-slate-800 bg-slate-900"
                      : "border-slate-200 bg-white shadow-sm"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-500">
                        {item.type === "Education" ? (
                          <GraduationCap size={25} />
                        ) : (
                          <BriefcaseBusiness size={25} />
                        )}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                            {item.type}
                          </span>

                          {item.is_current && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2 py-1 text-xs font-semibold text-green-500">
                              <CheckCircle2 size={13} />
                              Current
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 text-xl font-bold">
                          {item.title}
                        </h3>

                        <p className={`mt-1 ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                          {item.organization}
                        </p>

                        {item.duration && (
                          <p className={`mt-1 text-sm ${isDark ? "text-slate-500" : "text-slate-500"}`}>
                            {item.duration}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="rounded-lg border border-cyan-500/30 p-2 text-cyan-500 hover:bg-cyan-500/10"
                        aria-label="Edit entry"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
                        aria-label="Delete entry"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <p className={`mt-5 leading-7 ${isDark ? "text-slate-400" : "text-slate-700"}`}>
                    {item.description}
                  </p>

                  <p className={`mt-4 text-xs ${isDark ? "text-slate-500" : "text-slate-500"}`}>
                    Display Order: {item.sort_order}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
