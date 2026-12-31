
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import {
  ArrowLeft,
  Plus,
  Trash2,
  ExternalLink,
  Pencil,
  X,
  Sun,
  Moon,
} from "lucide-react";

type Project = {
  id: number;
  title: string;
  description: string;
  technologies: string[];
  github_url: string | null;
  live_url: string | null;
  featured: boolean;
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const isDark = theme === "dark";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [technologies, setTechnologies] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [featured, setFeatured] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("admin-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }

    loadProjects();
  }, []);

  function toggleTheme() {
    const newTheme = isDark ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
  }

  async function loadProjects() {
    setLoading(true);

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setProjects((data ?? []) as Project[]);
    }

    setLoading(false);
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setTechnologies("");
    setGithubUrl("");
    setLiveUrl("");
    setFeatured(false);
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(project: Project) {
    setEditingId(project.id);
    setTitle(project.title);
    setDescription(project.description);
    setTechnologies(project.technologies?.join(", ") || "");
    setGithubUrl(project.github_url || "");
    setLiveUrl(project.live_url || "");
    setFeatured(project.featured);
    setShowForm(true);
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    const projectData = {
      title,
      description,
      technologies: technologies
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      github_url: githubUrl || null,
      live_url: liveUrl || null,
      featured,
    };

    let error;

    if (editingId !== null) {
      const result = await supabase
        .from("projects")
        .update(projectData)
        .eq("id", editingId);

      error = result.error;
    } else {
      const result = await supabase
        .from("projects")
        .insert(projectData);

      error = result.error;
    }

    setSaving(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      editingId !== null
        ? "Project updated successfully!"
        : "Project added successfully!"
    );

    resetForm();
    await loadProjects();
  }

  async function deleteProject(id: number) {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Project deleted successfully!");
    await loadProjects();
  }

  const inputClass = `w-full rounded-lg border p-3 outline-none focus:border-cyan-500 ${
    isDark
      ? "border-slate-700 bg-slate-800 text-white"
      : "border-slate-300 bg-white text-slate-900"
  }`;

  return (
    <main
      className={`min-h-screen px-5 py-8 transition-colors md:px-10 ${
        isDark
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-6xl">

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

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-cyan-500">
              Manage Projects
            </h1>
            <p className={`mt-2 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
              Add, edit and manage your portfolio projects.
            </p>
          </div>

          <button
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setEditingId(null);
                setShowForm(true);
              }
            }}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Close Form" : "Add Project"}
          </button>
        </div>

        {message && (
          <p
            className={`mt-5 rounded-lg border p-3 text-sm ${
              isDark
                ? "border-slate-700 bg-slate-900"
                : "border-slate-200 bg-white"
            }`}
          >
            {message}
          </p>
        )}

        {showForm && (
          <form
            onSubmit={saveProject}
            className={`mt-8 space-y-5 rounded-2xl border p-6 ${
              isDark
                ? "border-slate-800 bg-slate-900"
                : "border-slate-200 bg-white shadow-sm"
            }`}
          >
            <h2 className="text-xl font-bold">
              {editingId !== null ? "Edit Project" : "Add New Project"}
            </h2>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project Title"
              className={inputClass}
            />

            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Project Description"
              rows={4}
              className={inputClass}
            />

            <input
              required
              value={technologies}
              onChange={(e) => setTechnologies(e.target.value)}
              placeholder="Technologies (HTML, CSS, JavaScript)"
              className={inputClass}
            />

            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="GitHub URL (optional)"
              className={inputClass}
            />

            <input
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="Live Demo URL (optional)"
              className={inputClass}
            />

            <label
              className={`flex items-center gap-3 ${
                isDark ? "text-slate-300" : "text-slate-700"
              }`}
            >
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-cyan-500"
              />
              Featured Project
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-cyan-500 px-6 py-3 font-bold text-slate-950 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Project"
                    : "Save Project"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className={`rounded-lg border px-6 py-3 ${
                  isDark
                    ? "border-slate-600 text-slate-300 hover:bg-slate-800"
                    : "border-slate-300 text-slate-700 hover:bg-slate-100"
                }`}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <section className="mt-10 grid gap-5 md:grid-cols-2">
          {loading ? (
            <p className={isDark ? "text-slate-400" : "text-slate-600"}>
              Loading projects...
            </p>
          ) : projects.length === 0 ? (
            <p className={isDark ? "text-slate-400" : "text-slate-600"}>
              No projects added yet.
            </p>
          ) : (
            projects.map((project) => (
              <article
                key={project.id}
                className={`rounded-2xl border p-6 ${
                  isDark
                    ? "border-slate-800 bg-slate-900"
                    : "border-slate-200 bg-white shadow-sm"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold">{project.title}</h2>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleEdit(project)}
                      className="text-cyan-500 hover:text-cyan-400"
                      aria-label={`Edit ${project.title}`}
                    >
                      <Pencil size={19} />
                    </button>

                    <button
                      onClick={() => deleteProject(project.id)}
                      className="text-red-500 hover:text-red-400"
                      aria-label={`Delete ${project.title}`}
                    >
                      <Trash2 size={19} />
                    </button>
                  </div>
                </div>

                {project.featured && (
                  <span className="mt-3 inline-block rounded-full bg-cyan-500/10 px-3 py-1 text-xs text-cyan-500">
                    Featured
                  </span>
                )}

                <p
                  className={`mt-4 text-sm leading-6 ${
                    isDark ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {project.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies?.map((tech) => (
                    <span
                      key={tech}
                      className={`rounded-md px-3 py-1 text-xs ${
                        isDark
                          ? "bg-slate-800 text-cyan-300"
                          : "bg-cyan-50 text-cyan-700"
                      }`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex gap-4 text-sm">
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-500 hover:underline"
                    >
                      GitHub <ExternalLink size={13} className="inline" />
                    </a>
                  )}

                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-500 hover:underline"
                    >
                      Live Demo <ExternalLink size={13} className="inline" />
                    </a>
                  )}
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
