"use client";

import { useEffect, useState, type FormEvent } from "react";
import NextLink from "next/link";
import {
  BarChart3,
  Briefcase,
  Check,
  KeyRound,
  LogOut,
  Mail,
  Shield,
  User,
  X,
} from "lucide-react";
import type { StoredInquiry, StudioProject } from "@/lib/studio-projects";
import type { PublicUser } from "@/lib/user-auth";
import type { AuthUserSummary } from "./AuthModal";

interface ProfileModalProps {
  open: boolean;
  initialUser: AuthUserSummary;
  showAdminShortcut: boolean;
  onClose: () => void;
  onUserUpdated: (user: AuthUserSummary) => void;
  onLogout: () => Promise<void>;
}

interface ProfileResponse {
  user: PublicUser;
  projects: StudioProject[];
  inquiries: StoredInquiry[];
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "U";
}

function formatDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat("ro-RO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toISOString().slice(0, 10);
  }
}

export function ProfileModal({
  open,
  initialUser,
  showAdminShortcut,
  onClose,
  onUserUpdated,
  onLogout,
}: ProfileModalProps) {
  const [tab, setTab] = useState<"profile" | "projects" | "security">("profile");
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [nameInput, setNameInput] = useState(initialUser.name);
  const [savingName, setSavingName] = useState(false);
  const [nameFeedback, setNameFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passFeedback, setPassFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch("/api/auth/profile", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: ProfileResponse | null) => {
        if (!cancelled && json) {
          setProfile(json);
          setNameInput(json.user.name);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const displayUser = profile?.user ?? {
    id: "",
    name: initialUser.name,
    email: initialUser.email,
    role: initialUser.role,
    createdAt: 0,
    lastLoginAt: 0,
  };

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
      setProfile((prev) => (prev ? { ...prev, user: json.user! } : prev));
      onUserUpdated({
        name: json.user.name,
        email: json.user.email,
        role: json.user.role,
      });
      setNameFeedback({ type: "ok", text: "Numele a fost actualizat." });
    } catch {
      setNameFeedback({ type: "err", text: "Eroare de rețea." });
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
      setPassFeedback({ type: "ok", text: "Parola a fost schimbată cu succes." });
    } catch {
      setPassFeedback({ type: "err", text: "Eroare de rețea." });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#0B0D11] p-6 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.95)] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#BEFF46]/60 to-transparent"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#BEFF46]/35 bg-[#BEFF46]/[0.1] font-display text-base font-bold text-[#BEFF46]">
              {getInitials(displayUser.name)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="profile-modal-title"
                  className="truncate font-display text-lg font-bold text-[#F5F5F5]"
                >
                  {displayUser.name}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${
                    displayUser.role === "admin"
                      ? "border-[#BEFF46]/35 bg-[#BEFF46]/10 text-[#BEFF46]"
                      : "border-white/[0.12] bg-white/[0.04] text-[#A1A1AA]"
                  }`}
                >
                  {displayUser.role === "admin" && <Shield className="h-2.5 w-2.5" />}
                  {displayUser.role}
                </span>
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 truncate font-mono text-xs text-[#A1A1AA]">
                <Mail className="h-3 w-3 shrink-0" />
                {displayUser.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Închide profil"
            className="cursor-pointer rounded-lg p-1.5 text-[#A1A1AA] transition-colors hover:bg-white/[0.06] hover:text-[#F5F5F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-5 grid grid-cols-3 rounded-xl border border-white/[0.08] bg-[#050608] p-1">
          {(
            [
              { id: "profile", label: "Profil", icon: User },
              {
                id: "projects",
                label: `Proiecte (${(profile?.projects.length ?? 0) + (profile?.inquiries.length ?? 0)})`,
                icon: Briefcase,
              },
              { id: "security", label: "Parolă", icon: KeyRound },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                  tab === item.id
                    ? "bg-[#BEFF46] text-[#050608]"
                    : "text-[#A1A1AA] hover:text-[#F5F5F5]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab: Profile */}
        {tab === "profile" && (
          <form onSubmit={handleSaveName} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
              >
                Nume afișat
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

            {displayUser.createdAt > 0 && (
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.06] bg-[#07080A] p-3 text-xs">
                <div>
                  <span className="text-[#71717A]">Membru din</span>
                  <p className="mt-0.5 font-mono text-[#E4E4E7]">
                    {formatDate(displayUser.createdAt)}
                  </p>
                </div>
                <div>
                  <span className="text-[#71717A]">Ultimul login</span>
                  <p className="mt-0.5 font-mono text-[#E4E4E7]">
                    {formatDate(displayUser.lastLoginAt)}
                  </p>
                </div>
              </div>
            )}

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
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BEFF46] px-4 py-2.5 text-sm font-semibold text-[#050608] transition-all hover:bg-[#D0FF78] disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              {savingName ? "Se salvează..." : "Salvează modificările"}
            </button>
          </form>
        )}

        {/* Tab: Projects & Inquiries */}
        {tab === "projects" && (
          <div className="mt-5 space-y-4">
            {loading ? (
              <p className="text-xs text-[#71717A]">Se încarcă proiectele...</p>
            ) : (profile?.projects.length ?? 0) === 0 && (profile?.inquiries.length ?? 0) === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#07080A] p-6 text-center">
                <p className="text-xs text-[#A1A1AA]">
                  Nu ai încă proiecte sau cereri asociate cu{" "}
                  <span className="font-mono text-[#F5F5F5]">{displayUser.email}</span>.
                </p>
              </div>
            ) : (
              <>
                {profile && profile.projects.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                      Proiecte active
                    </p>
                    {profile.projects.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-white/[0.08] bg-[#07080A] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-sm text-[#F5F5F5]">{p.name}</span>
                          <span className="font-mono text-xs font-semibold text-[#BEFF46]">
                            {p.progress}%
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-[#BEFF46]"
                            style={{ width: `${Math.max(4, p.progress)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {profile && profile.inquiries.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                      Cereri trimise
                    </p>
                    {profile.inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="rounded-xl border border-white/[0.08] bg-[#07080A] p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#F5F5F5]">
                            {inq.services.join(", ") || "Solicitare proiect"}
                          </span>
                          <span className="font-mono text-[10px] text-[#A1A1AA]">
                            {formatDate(inq.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-[#A1A1AA]">{inq.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Tab: Security */}
        {tab === "security" && (
          <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="current-pass"
                className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
              >
                Parola curentă
              </label>
              <input
                id="current-pass"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#BEFF46]/70 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="new-pass"
                className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
              >
                Parolă nouă (minim 8 caractere)
              </label>
              <input
                id="new-pass"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#BEFF46]/70 focus:outline-none"
              />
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
              className="w-full cursor-pointer rounded-xl bg-[#BEFF46] px-4 py-2.5 text-sm font-semibold text-[#050608] transition-all hover:bg-[#D0FF78] disabled:opacity-50"
            >
              {savingPassword ? "Se actualizează..." : "Schimbă parola"}
            </button>
          </form>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
          {showAdminShortcut ? (
            <NextLink
              href="/admin/analytics"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#BEFF46]/35 bg-[#BEFF46]/10 px-3 py-2 text-xs font-semibold text-[#BEFF46] hover:bg-[#BEFF46]/20"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Deschide Admin Panel
            </NextLink>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={async () => {
              await onLogout();
              onClose();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#07080A] px-3.5 py-2 text-xs font-medium text-red-300 transition-colors hover:border-red-500/40 hover:bg-red-500/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Deconectare
          </button>
        </div>
      </div>
    </div>
  );
}
