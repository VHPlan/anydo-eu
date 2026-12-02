"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Circle,
  FolderPlus,
  Inbox,
  Mail,
  Plus,
  Shield,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type {
  InquiryStatus,
  ProjectPriority,
  ProjectStatus,
  StoredInquiry,
  StudioProject,
} from "@/lib/studio-projects";
import type { PublicUser } from "@/lib/user-auth";

const STATUS_LABELS: Record<ProjectStatus, string> = {
  lead: "Lead",
  in_progress: "În lucru",
  review: "Review",
  completed: "Finalizat",
  paused: "Pauză",
};

const STATUS_STYLES: Record<ProjectStatus, string> = {
  lead: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  in_progress: "border-[#BEFF46]/35 bg-[#BEFF46]/10 text-[#BEFF46]",
  review: "border-purple-500/30 bg-purple-500/10 text-purple-300",
  completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  paused: "border-amber-500/30 bg-amber-500/10 text-amber-300",
};

const PRIORITY_STYLES: Record<ProjectPriority, string> = {
  low: "border-white/[0.1] bg-white/[0.04] text-[#A1A1AA]",
  medium: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  high: "border-red-500/35 bg-red-500/10 text-red-300",
};

const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "Nouă",
  contacted: "Contactat",
  converted: "Convertită",
  archived: "Arhivată",
};

function formatDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat("ro-RO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toISOString().slice(0, 16).replace("T", " ");
  }
}

export function ProjectsPanel() {
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [taskDrafts, setTaskDrafts] = useState<Record<string, string>>({});

  // Create form state
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("in_progress");
  const [priority, setPriority] = useState<ProjectPriority>("medium");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/projects", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { projects?: StudioProject[] } | null) => {
        if (!cancelled && json?.projects) {
          setProjects(json.projects);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          client,
          clientEmail,
          status,
          priority,
          budget,
          deadline,
          notes,
          progress: status === "completed" ? 100 : 10,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { project: StudioProject };
        setProjects((prev) => [json.project, ...prev]);
        setName("");
        setClient("");
        setClientEmail("");
        setBudget("");
        setDeadline("");
        setNotes("");
        setStatus("in_progress");
        setPriority("medium");
        setShowCreateForm(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const patchProject = async (id: string, patch: Partial<StudioProject>) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    const res = await fetch("/api/admin/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      const json = (await res.json()) as { project: StudioProject };
      setProjects((prev) => prev.map((p) => (p.id === id ? json.project : p)));
    }
  };

  const handleDelete = async (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  };

  const handleAddTask = async (project: StudioProject) => {
    const title = (taskDrafts[project.id] ?? "").trim();
    if (!title) return;
    const nextTasks = [
      ...project.tasks,
      { id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, title, done: false },
    ];
    setTaskDrafts((prev) => ({ ...prev, [project.id]: "" }));
    await patchProject(project.id, { tasks: nextTasks });
  };

  const handleToggleTask = async (project: StudioProject, taskId: string) => {
    const nextTasks = project.tasks.map((t) =>
      t.id === taskId ? { ...t, done: !t.done } : t,
    );
    const doneCount = nextTasks.filter((t) => t.done).length;
    const autoProgress =
      nextTasks.length > 0 ? Math.round((doneCount / nextTasks.length) * 100) : project.progress;
    await patchProject(project.id, { tasks: nextTasks, progress: autoProgress });
  };

  const handleDeleteTask = async (project: StudioProject, taskId: string) => {
    const nextTasks = project.tasks.filter((t) => t.id !== taskId);
    await patchProject(project.id, { tasks: nextTasks });
  };

  const filtered =
    statusFilter === "all" ? projects : projects.filter((p) => p.status === statusFilter);

  const activeCount = projects.filter(
    (p) => p.status === "in_progress" || p.status === "review",
  ).length;
  const completedCount = projects.filter((p) => p.status === "completed").length;
  const totalTasks = projects.reduce((acc, p) => acc + p.tasks.length, 0);
  const doneTasks = projects.reduce(
    (acc, p) => acc + p.tasks.filter((t) => t.done).length,
    0,
  );

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-5">
          <span className="text-xs text-[#A1A1AA]">Total Proiecte</span>
          <p className="mt-2 font-display text-3xl font-bold text-[#F5F5F5]">{projects.length}</p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-5">
          <span className="text-xs text-[#A1A1AA]">Active (În lucru / Review)</span>
          <p className="mt-2 font-display text-3xl font-bold text-[#BEFF46]">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-5">
          <span className="text-xs text-[#A1A1AA]">Finalizate</span>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-400">{completedCount}</p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-5">
          <span className="text-xs text-[#A1A1AA]">Task-uri bifate</span>
          <p className="mt-2 font-display text-3xl font-bold text-[#F5F5F5]">
            {doneTasks}
            <span className="text-lg text-[#71717A]">/{totalTasks}</span>
          </p>
        </div>
      </section>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["all", "lead", "in_progress", "review", "completed", "paused"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === st
                  ? "border-[#BEFF46]/60 bg-[#BEFF46] text-[#050608]"
                  : "border-white/[0.08] bg-[#0B0D11] text-[#A1A1AA] hover:text-[#F5F5F5]"
              }`}
            >
              {st === "all" ? "Toate" : STATUS_LABELS[st]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BEFF46] px-4 py-2 text-xs font-semibold text-[#050608] shadow-[0_0_20px_-4px_rgba(190,255,70,0.45)] transition-all hover:bg-[#D0FF78]"
        >
          {showCreateForm ? <X className="h-4 w-4" /> : <FolderPlus className="h-4 w-4" />}
          <span>{showCreateForm ? "Anulează" : "Proiect Nou"}</span>
        </button>
      </div>

      {/* Create Project Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#BEFF46]/25 bg-[#0B0D11] p-6 shadow-xl"
        >
          <h3 className="font-display text-base font-semibold text-[#F5F5F5]">
            Adaugă Proiect Nou
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#A1A1AA]">Nume proiect *</label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex. Website E-Commerce Client X"
                className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#BEFF46]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A1A1AA]">Client</label>
              <input
                type="text"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="ex. Studio Alpha / Intern"
                className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#BEFF46]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A1A1AA]">Email client</label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@domeniu.ro"
                className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#BEFF46]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A1A1AA]">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#BEFF46]/60 focus:outline-none"
              >
                {Object.entries(STATUS_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A1A1AA]">Prioritate</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ProjectPriority)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#BEFF46]/60 focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs text-[#A1A1AA]">Buget</label>
                <input
                  type="text"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="€2,500"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#BEFF46]/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#A1A1AA]">Deadline</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#BEFF46]/60 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs text-[#A1A1AA]">Note / Detalii proiect</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Obiective, livrabile, link-uri Figma / GitHub..."
              className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#BEFF46]/60 focus:outline-none"
            />
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-xl bg-[#BEFF46] px-5 py-2 text-xs font-semibold text-[#050608] hover:bg-[#D0FF78] disabled:opacity-50"
            >
              {saving ? "Se salvează..." : "Salvează Proiect"}
            </button>
          </div>
        </form>
      )}

      {/* Projects List */}
      {loading ? (
        <p className="text-sm text-[#71717A]">Se încarcă proiectele...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#0B0D11]/60 py-14 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-[#52525B]" />
          <p className="mt-3 text-sm text-[#A1A1AA]">
            Nu există încă proiecte aici. Apasă <strong>Proiect Nou</strong> sau convertește o
            cerere din tab-ul <strong>Cereri</strong>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-semibold text-[#F5F5F5]">
                        {project.name}
                      </h3>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${PRIORITY_STYLES[project.priority]}`}
                      >
                        {project.priority}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      {project.client}
                      {project.clientEmail ? ` · ${project.clientEmail}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Status proiect"
                      value={project.status}
                      onChange={(e) =>
                        void patchProject(project.id, {
                          status: e.target.value as ProjectStatus,
                          progress: e.target.value === "completed" ? 100 : project.progress,
                        })
                      }
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] focus:outline-none ${STATUS_STYLES[project.status]}`}
                    >
                      {Object.entries(STATUS_LABELS).map(([k, label]) => (
                        <option key={k} value={k} className="bg-[#0B0D11] text-[#F5F5F5]">
                          {label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleDelete(project.id)}
                      title="Șterge proiect"
                      className="cursor-pointer rounded-lg p-1.5 text-[#71717A] transition-colors hover:bg-red-500/10 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Meta row */}
                <div className="mt-3 flex flex-wrap gap-3 font-mono text-[11px] text-[#A1A1AA]">
                  {project.budget && (
                    <span className="rounded-md border border-white/[0.08] bg-[#07080A] px-2 py-0.5 text-[#BEFF46]">
                      Buget: {project.budget}
                    </span>
                  )}
                  {project.deadline && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#07080A] px-2 py-0.5">
                      <Calendar className="h-3 w-3" />
                      {project.deadline}
                    </span>
                  )}
                </div>

                {project.notes && (
                  <p className="mt-3 whitespace-pre-wrap rounded-xl border border-white/[0.05] bg-[#07080A] p-3 text-xs leading-relaxed text-[#D4D4D8]">
                    {project.notes}
                  </p>
                )}

                {/* Progress Slider */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#A1A1AA]">Progres</span>
                    <span className="font-mono font-semibold text-[#BEFF46]">
                      {project.progress}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={project.progress}
                    onChange={(e) =>
                      void patchProject(project.id, { progress: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full accent-[#BEFF46]"
                  />
                </div>

                {/* Tasks */}
                <div className="mt-4 border-t border-white/[0.06] pt-4">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                    Task-uri ({project.tasks.filter((t) => t.done).length}/{project.tasks.length})
                  </p>
                  <div className="space-y-1.5">
                    {project.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.05] bg-[#07080A] px-2.5 py-1.5 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => void handleToggleTask(project, task.id)}
                          className="flex flex-1 cursor-pointer items-center gap-2 text-left"
                        >
                          {task.done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#BEFF46]" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 shrink-0 text-[#52525B]" />
                          )}
                          <span className={task.done ? "text-[#71717A] line-through" : "text-[#E4E4E7]"}>
                            {task.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteTask(project, task.id)}
                          className="cursor-pointer text-[#52525B] hover:text-red-300"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2.5 flex gap-2">
                    <input
                      type="text"
                      value={taskDrafts[project.id] ?? ""}
                      onChange={(e) =>
                        setTaskDrafts((prev) => ({ ...prev, [project.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void handleAddTask(project);
                        }
                      }}
                      placeholder="Adaugă un task..."
                      className="flex-1 rounded-lg border border-white/[0.08] bg-[#050608] px-2.5 py-1.5 text-xs text-[#F5F5F5] placeholder-[#52525B] focus:border-[#BEFF46]/60 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleAddTask(project)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#BEFF46]/35 bg-[#BEFF46]/10 px-2.5 py-1.5 text-xs font-medium text-[#BEFF46] hover:bg-[#BEFF46]/20"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function InquiriesPanel({ onConverted }: { onConverted: () => void }) {
  const [inquiries, setInquiries] = useState<StoredInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [convertingId, setConvertingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/inquiries", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { inquiries?: StoredInquiry[] } | null) => {
        if (!cancelled && json?.inquiries) {
          setInquiries(json.inquiries);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  };

  const handleConvertToProject = async (inquiry: StoredInquiry) => {
    setConvertingId(inquiry.id);
    try {
      const projectName = inquiry.services[0]
        ? `${inquiry.services[0]} — ${inquiry.company || inquiry.name}`
        : `Proiect ${inquiry.company || inquiry.name}`;

      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: projectName,
          client: inquiry.company ? `${inquiry.name} (${inquiry.company})` : inquiry.name,
          clientEmail: inquiry.email,
          status: "lead",
          priority: "high",
          budget: inquiry.budget,
          notes: `Servicii: ${inquiry.services.join(", ") || "Custom"}\nTimeline: ${inquiry.timeline || "-"}\n\n${inquiry.message}`,
          progress: 5,
        }),
      });

      if (res.ok) {
        await handleStatusChange(inquiry.id, "converted");
        onConverted();
      }
    } finally {
      setConvertingId(null);
    }
  };

  if (loading) {
    return <p className="text-sm text-[#71717A]">Se încarcă cererile...</p>;
  }

  if (inquiries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#0B0D11]/60 py-14 text-center">
        <Inbox className="mx-auto h-8 w-8 text-[#52525B]" />
        <p className="mt-3 text-sm text-[#A1A1AA]">
          Nu există încă cereri trimise din formularul <strong>/request</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {inquiries.map((inq) => (
        <div
          key={inq.id}
          className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-semibold text-[#F5F5F5]">
                  {inq.name}
                </h3>
                {inq.company && (
                  <span className="text-xs text-[#A1A1AA]">· {inq.company}</span>
                )}
                <span className="rounded-md border border-white/[0.08] bg-[#07080A] px-2 py-0.5 font-mono text-[10px] text-[#71717A]">
                  {inq.locale}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#A1A1AA]">
                <a
                  href={`mailto:${inq.email}`}
                  className="inline-flex items-center gap-1 text-[#BEFF46] hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {inq.email}
                </a>
                <span className="font-mono text-[11px] text-[#71717A]">
                  {formatDate(inq.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={inq.status}
                onChange={(e) => void handleStatusChange(inq.id, e.target.value as InquiryStatus)}
                className="cursor-pointer rounded-lg border border-white/[0.12] bg-[#07080A] px-2.5 py-1.5 font-mono text-xs text-[#E4E4E7]"
              >
                {Object.entries(INQUIRY_STATUS_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>

              {inq.status !== "converted" && (
                <button
                  type="button"
                  disabled={convertingId === inq.id}
                  onClick={() => void handleConvertToProject(inq)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#BEFF46] px-3 py-1.5 text-xs font-semibold text-[#050608] hover:bg-[#D0FF78] disabled:opacity-50"
                >
                  <FolderPlus className="h-3.5 w-3.5" />
                  {convertingId === inq.id ? "Se creează..." : "Convertește în Proiect"}
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {inq.services.map((s) => (
              <span
                key={s}
                className="rounded-md border border-[#BEFF46]/25 bg-[#BEFF46]/[0.08] px-2 py-0.5 font-mono text-[11px] text-[#BEFF46]"
              >
                {s}
              </span>
            ))}
            {inq.budget && (
              <span className="rounded-md border border-white/[0.08] bg-[#07080A] px-2 py-0.5 font-mono text-[11px] text-[#D4D4D8]">
                Buget: {inq.budget}
              </span>
            )}
            {inq.timeline && (
              <span className="rounded-md border border-white/[0.08] bg-[#07080A] px-2 py-0.5 font-mono text-[11px] text-[#D4D4D8]">
                Timeline: {inq.timeline}
              </span>
            )}
          </div>

          <p className="mt-3 whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-[#07080A] p-3.5 text-xs leading-relaxed text-[#E4E4E7]">
            {inq.message}
          </p>
        </div>
      ))}
    </div>
  );
}

export function UsersPanel() {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/users", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { users?: PublicUser[] } | null) => {
        if (!cancelled && json?.users) {
          setUsers(json.users);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleRole = async (user: PublicUser) => {
    const nextRole = user.role === "admin" ? "user" : "admin";
    setUsers((prev) =>
      prev.map((u) => (u.email === user.email ? { ...u, role: nextRole } : u)),
    );
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: user.email, role: nextRole }),
    });
  };

  const handleDeleteUser = async (email: string) => {
    setUsers((prev) => prev.filter((u) => u.email !== email));
    await fetch(`/api/admin/users?email=${encodeURIComponent(email)}`, { method: "DELETE" });
  };

  if (loading) {
    return <p className="text-sm text-[#71717A]">Se încarcă utilizatorii...</p>;
  }

  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#0B0D11]/60 py-14 text-center">
        <Users className="mx-auto h-8 w-8 text-[#52525B]" />
        <p className="mt-3 text-sm text-[#A1A1AA]">
          Nu există încă utilizatori înregistrați din butonul <strong>Register</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
          Conturi Înregistrate ({users.length})
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
              <th className="py-3 pr-4">Nume</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Rol</th>
              <th className="py-3 pr-4">Înregistrat</th>
              <th className="py-3 pr-4">Ultimul Login</th>
              <th className="py-3 text-right">Acțiuni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-white/[0.02]">
                <td className="py-3 pr-4 font-medium text-[#F5F5F5]">{u.name}</td>
                <td className="py-3 pr-4 font-mono text-[#D4D4D8]">{u.email}</td>
                <td className="py-3 pr-4">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${
                      u.role === "admin"
                        ? "border-[#BEFF46]/40 bg-[#BEFF46]/10 text-[#BEFF46]"
                        : "border-white/[0.1] bg-white/[0.04] text-[#A1A1AA]"
                    }`}
                  >
                    {u.role === "admin" ? (
                      <Shield className="h-3 w-3" />
                    ) : (
                      <UserCheck className="h-3 w-3" />
                    )}
                    {u.role}
                  </span>
                </td>
                <td className="py-3 pr-4 font-mono text-[#A1A1AA]">
                  {formatDate(u.createdAt)}
                </td>
                <td className="py-3 pr-4 font-mono text-[#A1A1AA]">
                  {formatDate(u.lastLoginAt)}
                </td>
                <td className="py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleToggleRole(u)}
                      className="cursor-pointer rounded-lg border border-white/[0.1] bg-[#07080A] px-2.5 py-1 text-[11px] text-[#E4E4E7] hover:border-[#BEFF46]/50 hover:text-[#BEFF46]"
                    >
                      {u.role === "admin" ? "Fă User" : "Fă Admin"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteUser(u.email)}
                      title="Șterge utilizator"
                      className="cursor-pointer rounded-lg p-1.5 text-[#71717A] hover:bg-red-500/10 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
