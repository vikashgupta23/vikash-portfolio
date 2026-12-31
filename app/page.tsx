
"use client";

import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import { Mail, ExternalLink } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import emailjs from "@emailjs/browser";
import Image from "next/image";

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

type Achievement = {
  id: number;
  category: string;
  title: string;
  organization: string | null;
  event_date: string | null;
  description: string;
  sort_order: number;
};

type Project = {
  id: number;
  title: string;
  description: string;
  technologies: string[];
  github_url: string | null;
  live_url: string | null;
  featured: boolean;
};

type Skill = {
  id: number;
  name: string;
  category: string;
};

type Certification = {
  id: number;
  title: string;
  organization: string;
  issue_date: string | null;
  certificate_url: string;
};

export default function Home() {
  const [dark, setDark] = useState(true);
  const [themeLoaded, setThemeLoaded] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [contactStatus, setContactStatus] = useState("");

  const [journey, setJourney] = useState<Journey[]>([]);
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeLoading, setResumeLoading] = useState(true);

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [achievementsLoading, setAchievementsLoading] = useState(true);

  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillsLoading, setSkillsLoading] = useState(true);

  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [certificationsLoading, setCertificationsLoading] = useState(true);

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");

  const [currentYear, setCurrentYear] = useState(2026);

useEffect(() => {
  setCurrentYear(new Date().getFullYear());
}, []);

  // Load saved theme
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("portfolio-theme");

      if (savedTheme === "light") {
        setDark(false);
      } else {
        setDark(true);
      }
    } catch (error) {
      console.error("Theme loading error:", error);
    } finally {
      setThemeLoaded(true);
    }
  }, []);

  // Keep HTML theme synchronized with React theme
  useEffect(() => {
    if (!themeLoaded) return;

    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    document.body.style.backgroundColor = dark ? "#080b14" : "#ffffff";
    document.body.style.color = dark ? "#ffffff" : "#0f172a";

    try {
      localStorage.setItem(
        "portfolio-theme",
        dark ? "dark" : "light"
      );
    } catch (error) {
      console.error("Theme saving error:", error);
    }
  }, [dark, themeLoaded]);

  // Theme Toggle
  function toggleTheme() {
    setDark((previousTheme) => !previousTheme);
  }

  // Resume Fetch
  useEffect(() => {
    async function fetchResume() {
      const { data, error } = await supabase
        .from("resume_settings")
        .select("resume_url")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        console.error("Resume fetch error:", error.message);
      } else if (data) {
        setResumeUrl(data.resume_url);
      }

      setResumeLoading(false);
    }

    fetchResume();
  }, []);

  // Achievements Fetch
  useEffect(() => {
    async function fetchAchievements() {
      const { data, error } = await supabase
        .from("achievements_activities")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: false });

      if (error) {
        console.error("Achievements fetch error:", error.message);
        setAchievements([]);
      } else {
        setAchievements((data ?? []) as Achievement[]);
      }

      setAchievementsLoading(false);
    }

    fetchAchievements();
  }, []);

  // Journey Fetch
  useEffect(() => {
    async function fetchJourney() {
      const { data, error } = await supabase
        .from("journey")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: false });

      if (error) {
        console.error("Journey fetch error:", error.message);
      } else {
        setJourney((data ?? []) as Journey[]);
      }
    }

    fetchJourney();
  }, []);

  // Skills Fetch
  useEffect(() => {
    async function fetchSkills() {
      const { data, error } = await supabase
        .from("skills")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Skills fetch error:", error.message);
        setSkills([]);
      } else {
        setSkills((data ?? []) as Skill[]);
      }

      setSkillsLoading(false);
    }

    fetchSkills();
  }, []);

  // Certifications Fetch
  useEffect(() => {
    async function fetchCertifications() {
      const { data, error } = await supabase
        .from("certifications")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Certifications fetch error:", error.message);
        setCertifications([]);
      } else {
        setCertifications((data ?? []) as Certification[]);
      }

      setCertificationsLoading(false);
    }

    fetchCertifications();
  }, []);

  // Projects Fetch
  useEffect(() => {
    async function fetchProjects() {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Projects fetch error:", error.message);
        setProjects([]);
      } else {
        setProjects((data ?? []) as Project[]);
      }

      setProjectsLoading(false);
    }

    fetchProjects();
  }, []);

  // Safe Scroll Reveal Animation
  useEffect(() => {
    const elements = document.querySelectorAll(".reveal");

    // Make all sections visible if IntersectionObserver is unavailable
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("active");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0,
        rootMargin: "0px 0px 50px 0px",
      }
    );

    elements.forEach((element) => {
      if (!element.classList.contains("active")) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [
    skills,
    projects,
    journey,
    achievements,
    certifications,
  ]);

  // Navigation Links
  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Skills", href: "#skills" },
    { name: "Projects", href: "#projects" },
    { name: "Journey", href: "#journey" },
    { name: "Achievements", href: "#achievements" },
    { name: "Certificates", href: "#certificates" },
    { name: "Contact", href: "#contact" },
  ];

  // Theme Classes
  const bg = dark
    ? "bg-[#080b14] text-white"
    : "bg-white text-slate-900";

  const secondary = dark
    ? "bg-[#0d1220]"
    : "bg-slate-50";

  const card = dark
    ? "bg-[#111827] border-white/10"
    : "bg-white border-slate-200 shadow-sm";

  const muted = dark
    ? "text-gray-400"
    : "text-slate-600";

  const navBg = dark
    ? "bg-[#080b14]/90"
    : "bg-white/90";

  const border = dark
    ? "border-white/10"
    : "border-slate-200";

  // Contact Form Submit
  const handleContactSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setSending(true);
    setContactStatus("");

    try {
      await emailjs.send(
        "service_3uhu6yf",
        "template_w8y36bj",
        {
          from_name: contactName,
          from_email: contactEmail,
          message: contactMessage,
        },
        "QNfAV7vBhD0d5sOel"
      );

      setContactStatus(
        "Message sent successfully! Thank you for contacting me."
      );

      setContactName("");
      setContactEmail("");
      setContactMessage("");
    } catch (error) {
      console.error("Email sending failed:", error);

      setContactStatus(
        "Message could not be sent. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <main className={`min-h-screen ${bg} transition-colors duration-300`}>

      {/* Navigation */}
      <nav
        className={`sticky top-0 z-50 border-b ${border} ${navBg} backdrop-blur-xl`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <a
            href="#home"
            onClick={() => setMenuOpen(false)}
            className="flex items-center justify-center"
          >
            <Image
              src="/logo.png?v=2"
              alt="VG Blue Logo"
              width={80}
              height={80}
              priority
              unoptimized
              className="h-16 w-16 object-contain"
            />
          </a>

          {/* Desktop Menu */}
          <div className={`hidden gap-7 text-sm font-medium md:flex ${muted}`}>
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="link-hover transition hover:text-cyan-500"
              >
                {link.name}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className={`rounded-full border ${border} px-4 py-2 text-sm transition hover:border-cyan-500`}
            >
              {dark ? "☀️ Light" : "🌙 Dark"}
            </button>

            <a
              href="/admin/login"
              className={`hidden rounded-full border ${border} px-4 py-2.5 text-sm font-semibold transition hover:border-cyan-500 hover:text-cyan-500 sm:block`}
            >
              Admin Login
            </a>

            <a
              href="#contact"
              className="button-hover hidden rounded-full bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 sm:block"
            >
              Hire Me ↗
            </a>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              className={`rounded-lg border ${border} px-3 py-2 text-xl md:hidden`}
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className={`border-t ${border} px-6 py-5 md:hidden ${secondary}`}>
            <div className="flex flex-col gap-5">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`font-medium transition hover:text-cyan-500 ${muted}`}
                >
                  {link.name}
                </a>
              ))}

              <a
                href="/admin/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg bg-cyan-500 px-5 py-3 text-center font-bold text-slate-950"
              >
                Admin Login ↗
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section
        id="home"
        className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 md:grid-cols-2 md:py-36"
      >
        <div className="animate-slide-right">

          <div className="animate-fade-in mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-500">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Welcome to my portfolio
          </div>

          <p className={`animate-slide-up mb-4 text-lg font-medium ${muted}`}>
            Hello, I'm
          </p>

          <h1 className="animate-slide-up delay-200 text-5xl font-extrabold leading-tight tracking-tight md:text-7xl">
            Vikash
            <br />
            <span className="text-gradient-animated">Gupta.</span>
          </h1>

          <h2 className="animate-slide-up delay-300 mt-7 text-2xl font-bold md:text-3xl">
            Web Developer
          </h2>

          <p className={`animate-slide-up delay-500 mt-6 max-w-xl text-base leading-8 md:text-lg ${muted}`}>
            I build modern, responsive and user-friendly web experiences.
            I enjoy turning ideas into practical digital solutions through
            clean design, technology and continuous learning.
          </p>

          <div className="animate-slide-up delay-500 mt-9 flex flex-wrap gap-4">

            <a
              href="#projects"
              className="button-hover rounded-lg bg-cyan-500 px-7 py-3.5 font-bold text-slate-950 transition hover:bg-cyan-400"
            >
              View My Projects ↗
            </a>

            <a
              href="#contact"
              className={`button-hover rounded-lg border ${border} px-7 py-3.5 font-semibold transition hover:border-cyan-500`}
            >
              Contact Me
            </a>

            {!resumeLoading && resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button-hover rounded-lg border border-cyan-500 px-7 py-3.5 font-semibold text-cyan-500 transition hover:bg-cyan-500 hover:text-slate-950"
              >
                Download My Resume ↗
              </a>
            )}
          </div>

          <div className={`animate-fade-in mt-10 flex flex-wrap gap-5 text-sm ${muted}`}>
            <span>📍 India</span>
            <span>💻 Web Development</span>
            <span>🚀 Always Learning</span>
          </div>
        </div>

        {/* Profile Photo */}
        <div className="flex justify-center">
          <div className="animate-floating relative flex h-72 w-72 items-center justify-center rounded-full border border-cyan-500/30 bg-gradient-to-br from-cyan-500/20 via-blue-500/10 to-purple-500/20 p-3 shadow-2xl shadow-cyan-500/20 md:h-96 md:w-96">

            <div className="animate-glow relative h-full w-full overflow-hidden rounded-full border-4 border-cyan-500 shadow-xl">
              <Image
                src="/profile.webp"
                alt="Vikash Gupta - Web Developer"
                width={400}
                height={400}
                priority
                className="image-hover h-full w-full object-cover object-center"
              />
            </div>

            <div className={`absolute bottom-5 right-0 rounded-xl border ${border} ${card} px-5 py-3 shadow-xl`}>
              <p className="text-sm font-bold text-cyan-500">
                Web Developer
              </p>
              <p className={`text-xs ${muted}`}>
                Building for the web
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className={`reveal border-y ${border} ${secondary} px-6 py-24`}
      >
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-bold uppercase tracking-[4px] text-cyan-500">
            Discover my journey
          </p>

          <h2 className="mt-4 text-4xl font-extrabold md:text-5xl">
            About Me<span className="text-cyan-500">.</span>
          </h2>

          <p className={`mt-8 max-w-3xl text-lg leading-9 ${muted}`}>
            I'm Vikash Gupta, a web development learner at NavGurukul,
            passionate about building websites and useful digital
            applications. I enjoy working with modern web technologies,
            exploring new ideas and solving real-world problems through
            technology.
          </p>

          <p className={`mt-5 max-w-3xl text-lg leading-9 ${muted}`}>
            Along with web development, I have worked on Google Sheets
            and Apps Script automation projects. My goal is to keep
            improving my development skills and create meaningful
            digital experiences.
          </p>
        </div>
      </section>

      {/* Skills */}
      <section
        id="skills"
        className="reveal mx-auto max-w-7xl px-6 py-24"
      >
        <p className="text-sm font-bold uppercase tracking-[4px] text-cyan-500">
          My technical toolkit
        </p>

        <h2 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Skills & Technologies<span className="text-cyan-500">.</span>
        </h2>

        <p className={`mt-5 max-w-2xl ${muted}`}>
          Technologies and tools I use or am currently developing my
          skills in.
        </p>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {skillsLoading ? (
            <p className={`col-span-full ${muted}`}>
              Loading skills...
            </p>
          ) : skills.length === 0 ? (
            <p className={`col-span-full ${muted}`}>
              Skills coming soon. I am updating my technical toolkit.
            </p>
          ) : (
            skills.map((skill) => (
              <div
                key={skill.id}
                className={`card-hover rounded-xl border ${border} ${card} p-6`}
              >
                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10 text-xl text-cyan-500">
                  {"</>"}
                </div>

                <h3 className="font-bold">{skill.name}</h3>

                <p className={`mt-2 text-xs ${muted}`}>
                  {skill.category}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Projects */}
      <section
        id="projects"
        className={`reveal border-y ${border} ${secondary} px-6 py-24`}
      >
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-[4px] text-cyan-500">
            My Recent Work
          </p>

          <h2 className="mt-4 text-4xl font-extrabold md:text-5xl">
            Featured Projects<span className="text-cyan-500">.</span>
          </h2>

          <p className={`mt-5 max-w-2xl ${muted}`}>
            Here are some practical projects that reflect my learning,
            creativity and interest in building digital solutions.
          </p>

          <div className="mt-14 grid gap-8 md:grid-cols-2">
            {projectsLoading ? (
              <p className={muted}>Loading projects...</p>
            ) : projects.length === 0 ? (
              <div className={`card-hover col-span-full rounded-2xl border ${border} ${card} p-10 text-center`}>
                <div className="text-5xl">🚀</div>

                <h3 className="mt-5 text-2xl font-bold">
                  Projects Coming Soon
                </h3>

                <p className={`mt-3 ${muted}`}>
                  I'm currently working on exciting projects.
                  Please check back soon!
                </p>
              </div>
            ) : (
              projects.map((project, index) => (
                <div
                  key={project.id}
                  className={`card-hover group relative overflow-hidden rounded-2xl border ${border} ${card} p-8`}
                >
                  <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-cyan-500/5 blur-3xl transition group-hover:bg-cyan-500/15" />

                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <span className="text-5xl font-extrabold text-cyan-500/80">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      {project.featured && (
                        <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-500">
                          Featured Project
                        </span>
                      )}
                    </div>

                    <div className="mt-9 flex h-24 items-center justify-center rounded-xl border border-cyan-500/10 bg-gradient-to-br from-cyan-500/10 via-blue-500/5 to-purple-500/10 text-4xl text-cyan-500">
                      💻
                    </div>

                    <h3 className="mt-7 text-2xl font-bold transition group-hover:text-cyan-500">
                      {project.title}
                    </h3>

                    <p className={`mt-4 min-h-24 leading-8 ${muted}`}>
                      {project.description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {project.technologies?.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-500"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className={`mt-8 flex flex-wrap gap-4 border-t ${border} pt-6`}>
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="button-hover rounded-lg border border-cyan-500 px-5 py-3 text-sm font-semibold text-cyan-500 transition hover:bg-cyan-500 hover:text-slate-950"
                        >
                          GitHub ↗
                        </a>
                      )}

                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="button-hover rounded-lg bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
                        >
                          Live Demo ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Experience & Education */}
      <section
        id="journey"
        className={`reveal border-y ${border} ${secondary} px-6 py-24`}
      >
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-[4px] text-cyan-500">
            My Background
          </p>

          <h2 className="mt-4 text-4xl font-extrabold md:text-5xl">
            My Journey<span className="text-cyan-500">.</span>
          </h2>

          <div className="mt-14 grid gap-10 md:grid-cols-2">

            {/* Education */}
            <div>
              <h3 className="mb-7 text-2xl font-bold">
                Education
              </h3>

              <div className="space-y-6">
                {journey
                  .filter((item) => item.type === "Education")
                  .map((item) => (
                    <div
                      key={item.id}
                      className={`card-hover rounded-2xl border ${border} ${card} p-7`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-cyan-500">
                          Education
                        </span>

                        {item.is_current && (
                          <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-500">
                            ● Currently Pursuing
                          </span>
                        )}
                      </div>

                      <h4 className="mt-4 text-xl font-bold">
                        {item.title}
                      </h4>

                      <p className={`mt-2 ${muted}`}>
                        {item.organization}
                      </p>

                      {item.duration && (
                        <p className={`mt-2 text-sm ${muted}`}>
                          {item.duration}
                        </p>
                      )}

                      <p className={`mt-5 leading-7 ${muted}`}>
                        {item.description}
                      </p>
                    </div>
                  ))}

                {journey.filter((item) => item.type === "Education").length === 0 && (
                  <p className={muted}>
                    Education details will be updated soon.
                  </p>
                )}
              </div>
            </div>

            {/* Practical Experience */}
            <div>
              <h3 className="mb-7 text-2xl font-bold">
                Practical Experience
              </h3>

              <div className="space-y-6">
                {journey
                  .filter((item) => item.type !== "Education")
                  .map((item) => (
                    <div
                      key={item.id}
                      className={`card-hover rounded-2xl border ${border} ${card} p-7`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-cyan-500">
                          {item.type}
                        </span>

                        {item.is_current && (
                          <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-500">
                            ● Ongoing
                          </span>
                        )}
                      </div>

                      <h4 className="mt-4 text-xl font-bold">
                        {item.title}
                      </h4>

                      <p className={`mt-2 ${muted}`}>
                        {item.organization}
                      </p>

                      {item.duration && (
                        <p className={`mt-2 text-sm ${muted}`}>
                          {item.duration}
                        </p>
                      )}

                      <p className={`mt-5 leading-7 ${muted}`}>
                        {item.description}
                      </p>
                    </div>
                  ))}

                {journey.filter((item) => item.type !== "Education").length === 0 && (
                  <p className={muted}>
                    Practical experience details will be updated soon.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Achievements & Activities */}
      <section
        id="achievements"
        className={`reveal border-y ${border} ${secondary} px-6 py-24`}
      >
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-[4px] text-cyan-500">
            My Highlights
          </p>

          <h2 className="mt-4 text-4xl font-extrabold md:text-5xl">
            Achievements & Activities<span className="text-cyan-500">.</span>
          </h2>

          <p className={`mt-5 max-w-2xl ${muted}`}>
            Awards, competitions, projects and activities that reflect
            my learning, participation and personal growth.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {achievementsLoading ? (
              <p className={muted}>Loading achievements...</p>
            ) : achievements.length === 0 ? (
              <div className={`card-hover col-span-full rounded-2xl border ${border} ${card} p-10 text-center`}>
                <div className="text-5xl">🏆</div>

                <h3 className="mt-5 text-2xl font-bold">
                  Highlights Coming Soon
                </h3>

                <p className={`mt-3 ${muted}`}>
                  My achievements and activities will be updated here.
                </p>
              </div>
            ) : (
              achievements.map((item, index) => (
                <article
                  key={item.id}
                  className={`card-hover group rounded-2xl border ${border} ${card} p-7`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-500">
                      {item.category}
                    </span>

                    <span className="text-3xl font-extrabold text-cyan-500/30">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-bold transition group-hover:text-cyan-500">
                    {item.title}
                  </h3>

                  {item.organization && (
                    <p className="mt-2 text-sm text-cyan-500">
                      {item.organization}
                    </p>
                  )}

                  {item.event_date && (
                    <p className={`mt-2 text-xs ${muted}`}>
                      {new Date(item.event_date + "T00:00:00").toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  )}

                  <p className={`mt-5 leading-8 ${muted}`}>
                    {item.description}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section
        id="certificates"
        className="reveal mx-auto max-w-7xl px-6 py-24"
      >
        <p className="text-sm font-bold uppercase tracking-[4px] text-cyan-500">
          Learning & Growth
        </p>

        <h2 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Certifications & Achievements<span className="text-cyan-500">.</span>
        </h2>

        <p className={`mt-5 max-w-2xl ${muted}`}>
          Certificates and achievements from my learning journey.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {certificationsLoading ? (
            <p className={muted}>Loading certificates...</p>
          ) : certifications.length === 0 ? (
            <div className={`card-hover rounded-2xl border ${border} ${card} p-8`}>
              <div className="text-3xl">🎯</div>

              <h3 className="mt-5 text-xl font-bold">
                Continuous Learning
              </h3>

              <p className={`mt-3 leading-8 ${muted}`}>
                I continuously explore new technologies, improve my
                development skills and build practical projects.
              </p>

              <p className="mt-5 text-sm text-cyan-500">
                Certificates coming soon.
              </p>
            </div>
          ) : (
            certifications.map((certificate) => (
              <article
                key={certificate.id}
                className={`card-hover rounded-2xl border ${border} ${card} p-6`}
              >
                <div className="text-3xl">🏆</div>

                <h3 className="mt-5 text-xl font-bold">
                  {certificate.title}
                </h3>

                <p className="mt-2 text-sm text-cyan-500">
                  {certificate.organization}
                </p>

                {certificate.issue_date && (
                  <p className={`mt-3 text-xs ${muted}`}>
                    Issued: {certificate.issue_date}
                  </p>
                )}

                <a
                  href={certificate.certificate_url}
                  target="_blank"
                  rel="noreferrer"
                  className="button-hover mt-6 inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
                >
                  View Certificate ↗
                </a>
              </article>
            ))
          )}
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="reveal mx-auto max-w-5xl px-6 py-28 text-center"
      >
        <p className="text-sm font-bold uppercase tracking-[4px] text-cyan-500">
          Let's work together
        </p>

        <h2 className="mt-5 text-4xl font-extrabold md:text-6xl">
          Have a project in mind?
        </h2>

        <p className={`mx-auto mt-7 max-w-xl text-lg leading-8 ${muted}`}>
          I'm always interested in learning, connecting with people
          and exploring new opportunities in web development.
          Let's connect!
        </p>

        {/* Contact Form */}
        <form
          onSubmit={handleContactSubmit}
          className={`card-hover mx-auto mt-12 max-w-2xl rounded-2xl border ${border} ${card} p-6 text-left shadow-xl md:p-10`}
        >
          <h3 className="mb-7 text-2xl font-bold">
            Send Me a Message
          </h3>

          {/* Name */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold">
              Your Name
            </label>

            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Enter your name"
              className={`w-full rounded-lg border ${border} bg-transparent px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-cyan-500`}
            />
          </div>

          {/* Email */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold">
              Your Email
            </label>

            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="Enter your email"
              className={`w-full rounded-lg border ${border} bg-transparent px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-cyan-500`}
            />
          </div>

          {/* Message */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-semibold">
              Your Message
            </label>

            <textarea
              required
              rows={5}
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              placeholder="Write your message here..."
              className={`w-full resize-none rounded-lg border ${border} bg-transparent px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-cyan-500`}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={sending}
            className="button-hover flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-6 py-4 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Mail size={20} />

            {sending ? "Sending Message..." : "Send Message"}

            {!sending && <ExternalLink size={16} />}
          </button>

          {contactStatus && (
            <p
              className={`mt-4 text-center text-sm font-semibold ${
                contactStatus.startsWith("Message sent")
                  ? "text-green-500"
                  : "text-red-500"
              }`}
            >
              {contactStatus}
            </p>
          )}

          <p className={`mt-4 text-center text-xs ${muted}`}>
            Your message will be sent using the contact form.
          </p>
        </form>

        {/* Email Button */}
        <a
          href="https://mail.google.com/mail/?view=cm&fs=1&to=vikashgupta23@navgurukul.org"
          target="_blank"
          rel="noopener noreferrer"
          className="button-hover mt-10 inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-9 py-4 font-bold text-slate-950 transition hover:bg-cyan-400"
        >
          <Mail size={20} />
          Let's Talk
          <ExternalLink size={16} />
        </a>

        {/* Social Links */}
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <a
            href="https://www.linkedin.com/in/vikash-gupta-navgurukul/"
            target="_blank"
            rel="noopener noreferrer"
            className="button-hover flex items-center gap-2 rounded-lg border border-cyan-500 px-6 py-3 font-semibold text-cyan-500 transition hover:bg-cyan-500 hover:text-slate-950"
          >
            <FaLinkedin size={20} />
            LinkedIn
            <ExternalLink size={15} />
          </a>

          <a
            href="https://github.com/vikashgupta23"
            target="_blank"
            rel="noopener noreferrer"
            className={`button-hover flex items-center gap-2 rounded-lg border ${border} px-6 py-3 font-semibold transition hover:border-cyan-500`}
          >
            <FaGithub size={20} />
            GitHub
            <ExternalLink size={15} />
          </a>
        </div>
      </section>

      
 {/* Footer */}
<footer className={`border-t ${border} px-6 py-9 text-center text-sm ${muted}`}>
  <p>
    Copyright {currentYear}{" "}
    <span className="font-bold text-cyan-500">Vikash Gupta</span>.
    All rights reserved.
  </p>

  <p className="mt-3">
    Designed and Built with passion.
  </p>
</footer>

    </main>
  );
}
