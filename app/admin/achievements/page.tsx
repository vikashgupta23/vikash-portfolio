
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
  Save,
  X,
  Sun,
  Moon,
} from "lucide-react";

type Achievement = {
  id: number;
  category: string;
  title: string;
  organization: string | null;
  event_date: string | null;
  description: string;
  sort_order: number;
};

const categories = [
  "Awards & Recognition",
  "Competitions",
  "Academic Achievements",
  "Project Achievements",
  "Volunteering & Social Work",
  "Leadership & Teamwork",
  "Workshops & Events",
  "Public Speaking & Presentations",
  "Community Activities",
];

const emptyForm = {
  category: "Awards & Recognition",
  title: "",
  organization: "",
  event_date: "",
  description: "",
  sort_order: 0,
};

export default function AchievementsPage() {
  const router = useRouter();

  const [items, setItems] = useState<Achievement[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const savedTheme = localStorage.getItem("admin-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }

    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || user.email !== "vikashgupta23@navgurukul.org") {
        router.replace("/admin/login");
        return;
      }

      fetchItems();
    };

    checkAuth();
  }, [router]);

  const isDark = theme === "dark";

  const toggleTheme = () => {
    const newTheme = isDark ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
  };

  const fetchItems = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("achievements_activities")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: false });

    if (error) {
      alert("Data loading error: " + error.message);
    } else {
      setItems(data || []);
    }

    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      alert("Please fill in Title and Description.");
      return;
    }

    setSaving(true);

    const payload = {
      category: form.category,
      title: form.title.trim(),
      organization: form.organization.trim() || null,
      event_date: form.event_date || null,
      description: form.description.trim(),
      sort_order: Number(form.sort_order) || 0,
    };

    const result = editingId
      ? await supabase
          .from("achievements_activities")
          .update(payload)
          .eq("id", editingId)
      : await supabase
          .from("achievements_activities")
          .insert([payload]);

    if (result.error) {
      alert("Error: " + result.error.message);
    } else {
      alert(editingId ? "Updated successfully!" : "Added successfully!");
      resetForm();
      fetchItems();
    }

    setSaving(false);
  };

  const handleEdit = (item: Achievement) => {
    setForm({
      category: item.category,
      title: item.title,
      organization: item.organization || "",
      event_date: item.event_date || "",
      description: item.description,
      sort_order: item.sort_order || 0,
    });

    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this item?")) return;

    const { error } = await supabase
      .from("achievements_activities")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Delete error: " + error.message);
    } else {
      alert("Deleted successfully!");
      fetchItems();
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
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
      className={`min-h-screen px-4 py-8 transition-colors sm:px-8 ${
        isDark
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-6xl">

        <div className="mb-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 text-sm text-cyan-500 hover:text-cyan-400"
            >
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>

            <button
              onClick={toggleTheme}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 transition ${
                isDark
                  ? "border-slate-700 bg-slate-900 text-yellow-400 hover:bg-slate-800"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-200"
              }`}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
              {isDark ? "Light Mode" : "Dark Mode"}
            </button>
          </div>

          <h1 className="text-3xl font-bold">
            Achievements & Activities
          </h1>

          <p className={`mt-2 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
            Manage your achievements, awards and activities.
          </p>
        </div>

        <div
          className={`mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 ${
            isDark
              ? "border-slate-800 bg-slate-900"
              : "border-slate-200 bg-white shadow-sm"
          }`}
        >
          <div>
            <p className={`text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Total Records
            </p>
            <h2 className="mt-1 text-3xl font-bold">{items.length}</h2>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <Plus size={18} /> Add New
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className={`mb-8 space-y-5 rounded-2xl border p-6 ${
              isDark
                ? "border-cyan-500/30 bg-slate-900"
                : "border-cyan-200 bg-white shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Achievement / Activity" : "Add New Achievement / Activity"}
              </h2>

              <button type="button" onClick={resetForm}>
                <X className={isDark ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-900"} />
              </button>
            </div>

            <div>
              <label className={labelClass}>Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Enter title"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Organization</label>
                <input
                  type="text"
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  placeholder="Organization or event name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Event Date</label>
                <input
                  type="date"
                  value={form.event_date}
                  onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Display Order</label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Description *</label>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Write a short description..."
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
              >
                <Save size={17} />
                {saving ? "Saving..." : editingId ? "Update" : "Save"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className={`rounded-lg border px-6 py-3 ${
                  isDark
                    ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                    : "border-slate-300 text-slate-700 hover:bg-slate-100"
                }`}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {loading ? (
            <p className={`py-10 text-center ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Loading...
            </p>
          ) : items.length === 0 ? (
            <div
              className={`rounded-2xl border p-10 text-center ${
                isDark
                  ? "border-slate-800 bg-slate-900 text-slate-400"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              No achievements or activities added yet.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border p-5 ${
                  isDark
                    ? "border-slate-800 bg-slate-900"
                    : "border-slate-200 bg-white shadow-sm"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1">
                    <span className="inline-block rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-500">
                      {item.category}
                    </span>

                    <h3 className="mt-3 text-xl font-bold">{item.title}</h3>

                    {item.organization && (
                      <p className={`mt-1 text-sm ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                        {item.organization}
                      </p>
                    )}

                    {item.event_date && (
                      <p className={`mt-1 text-sm ${isDark ? "text-slate-500" : "text-slate-500"}`}>
                        {new Date(item.event_date + "T00:00:00").toLocaleDateString("en-IN")}
                      </p>
                    )}

                    <p className={`mt-3 whitespace-pre-wrap text-sm leading-7 ${
                      isDark ? "text-slate-300" : "text-slate-700"
                    }`}>
                      {item.description}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="rounded-lg border border-cyan-500/30 p-2 text-cyan-500 hover:bg-cyan-500/10"
                      title="Edit"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </main>
  );
}
