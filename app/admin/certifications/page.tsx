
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
  ExternalLink,
  Sun,
  Moon,
} from "lucide-react";

type Certification = {
  id: number;
  title: string;
  organization: string;
  issue_date: string | null;
  certificate_url: string;
};

export default function CertificationsPage() {
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const [title, setTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [certificateUrl, setCertificateUrl] = useState("");

  useEffect(() => {
    const savedTheme = localStorage.getItem("admin-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }

    loadCertifications();
  }, []);

  const isDark = theme === "dark";

  function toggleTheme() {
    const newTheme = isDark ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
  }

  async function loadCertifications() {
    setLoading(true);

    const { data, error } = await supabase
      .from("certifications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setCertifications((data ?? []) as Certification[]);
    }

    setLoading(false);
  }

  function resetForm() {
    setTitle("");
    setOrganization("");
    setIssueDate("");
    setCertificateUrl("");
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(certificate: Certification) {
    setEditingId(certificate.id);
    setTitle(certificate.title);
    setOrganization(certificate.organization);
    setIssueDate(certificate.issue_date || "");
    setCertificateUrl(certificate.certificate_url);
    setShowForm(true);
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveCertification(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const certificationData = {
      title,
      organization,
      issue_date: issueDate || null,
      certificate_url: certificateUrl,
    };

    const { error } = editingId
      ? await supabase
          .from("certifications")
          .update(certificationData)
          .eq("id", editingId)
      : await supabase
          .from("certifications")
          .insert(certificationData);

    setSaving(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    const successMessage = editingId
      ? "Certificate updated successfully!"
      : "Certificate added successfully!";

    resetForm();
    setMessage(successMessage);
    await loadCertifications();
  }

  async function deleteCertification(id: number) {
    if (!window.confirm("Are you sure you want to delete this certificate?")) {
      return;
    }

    const { error } = await supabase
      .from("certifications")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Certificate deleted successfully!");
    await loadCertifications();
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

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-cyan-500">
              Manage Certifications
            </h1>
            <p className={`mt-2 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
              Add and manage your PDF certificates.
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
            Add Certificate
          </button>
        </div>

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

        {showForm && (
          <form
            onSubmit={saveCertification}
            className={`mt-8 space-y-5 rounded-2xl border p-6 ${
              isDark
                ? "border-slate-800 bg-slate-900"
                : "border-slate-200 bg-white shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Certificate" : "Add New Certificate"}
              </h2>

              <button
                type="button"
                onClick={resetForm}
                className={isDark ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-900"}
              >
                <X size={20} />
              </button>
            </div>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Certificate Name"
              className={inputClass}
            />

            <input
              required
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Issuing Organization"
              className={inputClass}
            />

            <div>
              <label className={`mb-2 block text-sm ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                Issue Date (Optional)
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <input
              required
              type="url"
              value={certificateUrl}
              onChange={(e) => setCertificateUrl(e.target.value)}
              placeholder="Google Drive PDF Shareable Link"
              className={inputClass}
            />

            <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Make sure your Google Drive PDF sharing is set to
              Anyone with the link - Viewer.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-cyan-500 px-6 py-3 font-bold text-slate-950 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Certificate"
                    : "Save Certificate"}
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

        <section className="mt-10 grid gap-5 md:grid-cols-2">
          {loading ? (
            <p className={isDark ? "text-slate-400" : "text-slate-600"}>
              Loading certificates...
            </p>
          ) : certifications.length === 0 ? (
            <p className={isDark ? "text-slate-400" : "text-slate-600"}>
              No certificates added yet.
            </p>
          ) : (
            certifications.map((certificate) => (
              <article
                key={certificate.id}
                className={`rounded-2xl border p-6 ${
                  isDark
                    ? "border-slate-800 bg-slate-900"
                    : "border-slate-200 bg-white shadow-sm"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold">
                      {certificate.title}
                    </h2>
                    <p className="mt-2 text-sm text-cyan-500">
                      {certificate.organization}
                    </p>
                    {certificate.issue_date && (
                      <p className={`mt-2 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        Issued: {certificate.issue_date}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleEdit(certificate)}
                      className="text-cyan-500 hover:text-cyan-400"
                      aria-label="Edit certificate"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => deleteCertification(certificate.id)}
                      className="text-red-400 hover:text-red-300"
                      aria-label="Delete certificate"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <a
                  href={certificate.certificate_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-500 hover:underline"
                >
                  View Certificate
                  <ExternalLink size={15} />
                </a>
              </article>
            ))
          )}
        </section>

      </div>
    </main>
  );
}
