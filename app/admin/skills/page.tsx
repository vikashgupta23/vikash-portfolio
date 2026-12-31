
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  X,
  Sun,
  Moon,
} from "lucide-react";

type Skill = {
  id: number;
  name: string;
  category: string;
};

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Frontend");

  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const isDark = theme === "dark";

  useEffect(() => {
    const savedTheme = localStorage.getItem("admin-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }

    loadSkills();
  }, []);

  function toggleTheme() {
    const newTheme = isDark ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
  }

  async function loadSkills() {
    setLoading(true);

    const { data, error } = await supabase
      .from("skills")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setSkills((data ?? []) as Skill[]);
    }

    setLoading(false);
  }

  function resetForm() {
    setName("");
    setCategory("Frontend");
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(skill: Skill) {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category || "Other");
    setShowForm(true);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveSkill(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const skillData = { name, category };

    const { error } = editingId
      ? await supabase
          .from("skills")
          .update(skillData)
          .eq("id", editingId)
      : await supabase
          .from("skills")
          .insert(skillData);

    setSaving(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      editingId
        ? "Skill updated successfully!"
        : "Skill added successfully!"
    );

    resetForm();
    await loadSkills();
  }

  async function deleteSkill(id: number) {
    if (!window.confirm("Are you sure you want to delete this skill?")) {
      return;
    }

    const { error } = await supabase
      .from("skills")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Skill deleted successfully!");
    await loadSkills();
  }

  return (
    <main
      className={`min-h-screen px-5 py-8 transition-colors duration-300 md:px-10 ${
        isDark
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-6xl">

        {/* Top Navigation */}
        <div className="mb-8 flex items-center justify-between gap-4">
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
            className={`flex items-center gap-2 rounded-lg border px-4 py-2 transition ${
              isDark
                ? "border-slate-700 bg-slate-900 text-yellow-400 hover:bg-slate-800"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-200"
            }`}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
            {isDark ? "Light Mode" : "Dark Mode"}
          </button>
        </div>

        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-cyan-500">
              Manage Skills
            </h1>
            <p
              className={`mt-2 ${
                isDark ? "text-slate-400" : "text-slate-600"
              }`}
            >
              Add and manage your portfolio skills.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <Plus size={18} />
            Add Skill
          </button>
        </div>

        {/* Message */}
        {message && (
          <p
            className={`mt-5 rounded-lg border p-3 text-sm ${
              isDark
                ? "border-slate-700 bg-slate-900 text-slate-200"
                : "border-slate-300 bg-white text-slate-700"
            }`}
          >
            {message}
          </p>
        )}

        {/* Add / Edit Form */}
        {showForm && (
          <form
            onSubmit={saveSkill}
            className={`mt-8 space-y-5 rounded-2xl border p-6 ${
              isDark
                ? "border-slate-800 bg-slate-900"
                : "border-slate-200 bg-white shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Skill" : "Add New Skill"}
              </h2>

              <button
                type="button"
                onClick={resetForm}
                className={
                  isDark
                    ? "text-slate-400 hover:text-white"
                    : "text-slate-500 hover:text-slate-900"
                }
              >
                <X size={20} />
              </button>
            </div>

            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Skill Name (e.g. React.js)"
              className={`w-full rounded-lg border p-3 outline-none focus:border-cyan-500 ${
                isDark
                  ? "border-slate-700 bg-slate-800 text-white placeholder:text-slate-500"
                  : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400"
              }`}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`w-full rounded-lg border p-3 outline-none focus:border-cyan-500 ${
                isDark
                  ? "border-slate-700 bg-slate-800 text-white"
                  : "border-slate-300 bg-white text-slate-900"
              }`}
            >
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Database">Database</option>
              <option value="Programming">Programming</option>
              <option value="Tools">Tools</option>
              <option value="Other">Other</option>
            </select>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-cyan-500 px-6 py-3 font-bold text-slate-950 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Skill"
                    : "Save Skill"}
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

        {/* Skills List */}
        <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <p
              className={
                isDark ? "text-slate-400" : "text-slate-600"
              }
            >
              Loading skills...
            </p>
          ) : skills.length === 0 ? (
            <p
              className={
                isDark ? "text-slate-400" : "text-slate-600"
              }
            >
              No skills added yet.
            </p>
          ) : (
            skills.map((skill) => (
              <article
                key={skill.id}
                className={`rounded-2xl border p-5 transition-colors ${
                  isDark
                    ? "border-slate-800 bg-slate-900"
                    : "border-slate-200 bg-white shadow-sm"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">
                      {skill.name}
                    </h2>
                    <p className="mt-2 text-sm text-cyan-500">
                      {skill.category}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleEdit(skill)}
                      className="text-cyan-500 hover:text-cyan-400"
                      aria-label={`Edit ${skill.name}`}
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => deleteSkill(skill.id)}
                      className="text-red-500 hover:text-red-400"
                      aria-label={`Delete ${skill.name}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

      </div>
    </main>
  );
}
