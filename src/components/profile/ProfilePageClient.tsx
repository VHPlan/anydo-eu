"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Inbox,
  KeyRound,
  LogOut,
  Mail,
  Shield,
  Sparkles,
  User,
} from "lucide-react";
import type { ProjectStatus, StoredInquiry, StudioProject } from "@/lib/studio-projects";
import type { PublicUser } from "@/lib/user-auth";

interface ProfilePageClientProps {
  initialUser: PublicUser;
  projects: StudioProject[];
  inquiries: StoredInquiry[];
  isAdmin: boolean;
  locale: string;
}

const STATUS_LABELS: Record<ProjectStatus, string> = {
  lead: "Lead",
  in_progress: "În lucru",
  review: "Review",
  completed: "Finalizat",
  paused: "Pauză",
};

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

function formatDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat("ro-RO", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toISOString().slice(0, 10);
  }
}

function formatDateTime(ts: number): string {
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

export function ProfilePageClient({
  initialUser,
  projects,
  inquiries,
  isAdmin,
  locale,
}: ProfilePageClientProps) {
  const router = useRouter();
  const homeHref = `/${locale}`;
  const requestHref = `/${locale}/request`;
  const [user, setUser] = useState<PublicUser>(initialUser);
  const [nameInput, setNameInput] = useState(initialUser.name);
  const [savingName, setSavingName] = useState(false);
  const [nameFeedback, setNameFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passFeedback, setPassFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  // Sync the lightweight base64url UI cookie so returning to the main site always shows the user pill
  useEffect(() => {
    try {
      const json = JSON.stringify({ name: user.name, email: user.email, role: user.role });
      const bytes = new TextEncoder().encode(json);
      let binary = "";
      bytes.forEach((b) => {
        binary += String.fromCharCode(b);
      });
      const b64url = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      document.cookie = `anydo_user_ui=${b64url}; path=/; max-age=1209600; samesite=lax`;
    } catch {
      // Ignore cookie sync errors
    }
  }, [user]);

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    setNameFeedback(null);
    setSavingName(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameInput }),
      });
      const json = (await res.json()) as { ok?: boolean; user?: PublicUser; error?: string };
      if (!res.ok || !json.user) {
        setNameFeedback({ type: "err", text: json.error ?? "Nu s-a putut actualiza numele." });
        return;
      }
      setUser(json.user);
      setNameFeedback({ type: "ok", text: "Numele a fost actualizat cu succes." });
    } catch {
      setNameFeedback({ type: "err", text: "Eroare de rețea. Încearcă din nou." });
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPassFeedback(null);
    setSavingPassword(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setPassFeedback({ type: "err", text: json.error ?? "Eroare la schimbarea parolei." });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setPassFeedback({ type: "ok", text: "Parola a fost actualizată cu succes." });
    } catch {
      setPassFeedback({ type: "err", text: "Eroare de rețea. Încearcă din nou." });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "DELETE" });
    router.push(homeHref);
    router.refresh();
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#050608] text-[#F5F5F5]">
      {/* Ambient Atmospheric Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_65%_55%_at_50%_-12%,rgba(190,255,70,0.10),transparent)]"
      />

      {/* Top Smoked-Glass Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#07090C]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-white/[0.2] hover:text-[#FFFFFF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Înapoi la site</span>
            </Link>
            <span className="hidden h-4 w-px bg-white/[0.12] sm:inline-block" />
            <Link
              href={homeHref}
              className="hidden font-display text-lg font-bold tracking-[-0.04em] text-[#F5F5F5] sm:inline-block"
            >
              any<span className="text-[#BEFF46]">do.</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link
                href="/admin/analytics"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#BEFF46]/35 bg-[#BEFF46]/10 px-3 py-1.5 text-xs font-semibold text-[#BEFF46] transition-all hover:bg-[#BEFF46]/20"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                <span>Admin Panel</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0D0F13] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Deconectare</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Profile Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-gradient-to-br from-[#0E1116] via-[#0A0C10] to-[#08090C] p-6 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.9)] sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#BEFF46]/65 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#BEFF46]/[0.08] blur-[80px]"
          />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-5">
              {/* Glowing Avatar */}
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#BEFF46]/40 bg-[#BEFF46]/[0.12] font-display text-2xl font-bold text-[#BEFF46] shadow-[0_0_32px_-8px_rgba(190,255,70,0.5)]">
                {getInitials(user.name)}
                <span
                  title="Cont activ"
                  className="absolute -right-1 -bottom-1 h-4 w-4 rounded-full border-2 border-[#0A0C10] bg-[#BEFF46]"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#F5F5F5] sm:text-3xl">
                    {user.name}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      user.role === "admin"
                        ? "border-[#BEFF46]/40 bg-[#BEFF46]/15 text-[#BEFF46]"
                        : "border-white/[0.12] bg-white/[0.05] text-[#D4D4D8]"
                    }`}
                  >
                    {user.role === "admin" ? (
                      <Shield className="h-3 w-3" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    {user.role === "admin" ? "Administrator" : "Membru ANYDO"}
                  </span>
                </div>

                <p className="mt-1.5 flex items-center gap-2 font-mono text-xs text-[#A1A1AA]">
                  <Mail className="h-3.5 w-3.5 text-[#BEFF46]" />
                  {user.email}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 font-mono text-[11px] text-[#71717A]">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.025] px-2.5 py-1">
                    <Calendar className="h-3 w-3 text-[#A1A1AA]" />
                    Membru din {formatDate(user.createdAt)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.025] px-2.5 py-1">
                    <Clock className="h-3 w-3 text-[#A1A1AA]" />
                    Ultimul login: {formatDateTime(user.lastLoginAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick CTA */}
            <div className="flex flex-wrap gap-2.5">
              <Link
                href={requestHref}
                className="inline-flex items-center gap-2 rounded-xl bg-[#BEFF46] px-5 py-3 text-xs font-semibold text-[#050608] shadow-[0_0_26px_-6px_rgba(190,255,70,0.5)] transition-all hover:-translate-y-0.5 hover:bg-[#D0FF78]"
              >
                <span>Trimite un proiect nou</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Mini Stats Bar */}
          <div className="relative mt-7 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.06] bg-[#07080A]/80 p-4">
              <span className="text-xs text-[#A1A1AA]">Proiecte asociate</span>
              <p className="mt-1 font-display text-2xl font-bold text-[#F5F5F5]">
                {projects.length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.06] bg-[#07080A]/80 p-4">
              <span className="text-xs text-[#A1A1AA]">Cereri trimise</span>
              <p className="mt-1 font-display text-2xl font-bold text-[#F5F5F5]">
                {inquiries.length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.06] bg-[#07080A]/80 p-4">
              <span className="text-xs text-[#A1A1AA]">Status cont</span>
              <p className="mt-1 flex items-center gap-2 font-display text-xl font-bold text-[#BEFF46]">
                <CheckCircle2 className="h-5 w-5" />
                Activ & Verificat
              </p>
            </div>
          </div>
        </section>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Projects & Inquiries */}
          <div className="space-y-6 lg:col-span-7">
            {/* Projects Card */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BEFF46]/25 bg-[#BEFF46]/[0.08] text-[#BEFF46]">
                    <Briefcase className="h-4 w-4" />
                  </div>
                  <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
                    Proiectele tale ({projects.length})
                  </h2>
                </div>
              </div>

              {projects.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-white/[0.1] bg-[#07080A] p-7 text-center">
                  <p className="text-sm text-[#A1A1AA]">
                    Nu ai încă proiecte active asociate cu acest cont.
                  </p>
                  <Link
                    href={requestHref}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#BEFF46] hover:underline"
                  >
                    Pornește un proiect cu ANYDO <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="mt-5 space-y-3.5">
                  {projects.map((p) => {
                    const doneTasks = p.tasks.filter((t) => t.done).length;
                    return (
                      <div
                        key={p.id}
                        className="rounded-xl border border-white/[0.08] bg-[#07080A] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-semibold text-[#F5F5F5]">
                            {p.name}
                          </h3>
                          <span className="rounded-full border border-[#BEFF46]/30 bg-[#BEFF46]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#BEFF46]">
                            {STATUS_LABELS[p.status]}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs text-[#A1A1AA]">
                          <span>
                            Progres{p.tasks.length > 0 ? ` · ${doneTasks}/${p.tasks.length} task-uri` : ""}
                          </span>
                          <span className="font-mono font-semibold text-[#BEFF46]">
                            {p.progress}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-[#BEFF46]"
                            style={{ width: `${Math.max(4, p.progress)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Inquiries Card */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BEFF46]/25 bg-[#BEFF46]/[0.08] text-[#BEFF46]">
                  <Inbox className="h-4 w-4" />
                </div>
                <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
                  Cererile tale ({inquiries.length})
                </h2>
              </div>

              {inquiries.length === 0 ? (
                <p className="mt-4 text-xs text-[#71717A]">
                  Nu ai trimis încă solicitări din formularul de proiect cu emailul{" "}
                  <span className="font-mono text-[#A1A1AA]">{user.email}</span>.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl border border-white/[0.08] bg-[#07080A] p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-[#F5F5F5]">
                          {inq.services.join(", ") || "Solicitare proiect"}
                        </span>
                        <span className="font-mono text-[11px] text-[#71717A]">
                          {formatDateTime(inq.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-3 leading-relaxed text-[#A1A1AA]">
                        {inq.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Settings & Security */}
          <div className="space-y-6 lg:col-span-5">
            {/* Edit Profile Details */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BEFF46]/25 bg-[#BEFF46]/[0.08] text-[#BEFF46]">
                  <User className="h-4 w-4" />
                </div>
                <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
                  Setări Profil
                </h2>
              </div>

              <form onSubmit={handleSaveName} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Nume complet
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    required
                    minLength={2}
                    maxLength={80}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#BEFF46]/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                    Adresă email
                  </label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-white/[0.06] bg-[#07080A] px-3.5 py-2.5 font-mono text-xs text-[#71717A]"
                  />
                </div>

                {nameFeedback && (
                  <p
                    className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                      nameFeedback.type === "ok"
                        ? "border-[#BEFF46]/30 bg-[#BEFF46]/10 text-[#BEFF46]"
                        : "border-red-500/30 bg-red-500/10 text-red-300"
                    }`}
                  >
                    {nameFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingName}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BEFF46] px-4 py-2.5 text-xs font-semibold text-[#050608] transition-all hover:bg-[#D0FF78] disabled:opacity-50"
                >
                  <Check className="h-4 w-4" />
                  {savingName ? "Se salvează..." : "Salvează numele"}
                </button>
              </form>
            </section>

            {/* Change Password */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0B0D11]/90 p-6 shadow-lg">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BEFF46]/25 bg-[#BEFF46]/[0.08] text-[#BEFF46]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
                  Securitate & Parolă
                </h2>
              </div>

              <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="current-pass"
                    className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Parola curentă
                  </label>
                  <div className="relative">
                    <input
                      id="current-pass"
                      type={showCurrentPass ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      className="w-full rounded-xl border border-white/[0.1] bg-[#050608] py-2.5 pr-10 pl-3.5 text-sm text-[#F5F5F5] focus:border-[#BEFF46]/70 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPass((prev) => !prev)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#71717A] hover:text-[#F5F5F5]"
                    >
                      {showCurrentPass ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="new-pass"
                    className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Parolă nouă (minim 8 caractere)
                  </label>
                  <div className="relative">
                    <input
                      id="new-pass"
                      type={showNewPass ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={8}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#050608] py-2.5 pr-10 pl-3.5 text-sm text-[#F5F5F5] focus:border-[#BEFF46]/70 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass((prev) => !prev)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#71717A] hover:text-[#F5F5F5]"
                    >
                      {showNewPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {passFeedback && (
                  <p
                    className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                      passFeedback.type === "ok"
                        ? "border-[#BEFF46]/30 bg-[#BEFF46]/10 text-[#BEFF46]"
                        : "border-red-500/30 bg-red-500/10 text-red-300"
                    }`}
                  >
                    {passFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="w-full cursor-pointer rounded-xl border border-[#BEFF46]/40 bg-[#BEFF46]/10 px-4 py-2.5 text-xs font-semibold text-[#BEFF46] transition-all hover:bg-[#BEFF46]/20 disabled:opacity-50"
                >
                  {savingPassword ? "Se actualizează..." : "Actualizează parola"}
                </button>
              </form>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
