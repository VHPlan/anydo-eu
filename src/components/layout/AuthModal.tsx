"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, LogIn, UserPlus, X } from "lucide-react";
import type { AppLocale } from "@/config/site";
import { getPanelTranslations } from "@/lib/panel-i18n";

export type AuthMode = "login" | "register";

export interface AuthUserSummary {
  name: string;
  email: string;
  role: "user" | "admin";
}

interface AuthModalProps {
  open: boolean;
  initialMode: AuthMode;
  locale: AppLocale;
  onClose: () => void;
  onSuccess: (user: AuthUserSummary) => void;
}

export function AuthModal({ open, initialMode, locale, onClose, onSuccess }: AuthModalProps) {
  const t = getPanelTranslations(locale).auth;
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload = mode === "register" ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: AuthUserSummary;
      };

      if (!res.ok || !json.user) {
        setError(json.error ?? t.genericError);
        return;
      }

      setName("");
      setEmail("");
      setPassword("");
      onSuccess(json.user);
      onClose();
    } catch {
      setError(t.networkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0D11] p-6 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.95)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#BEFF46]/60 to-transparent"
        />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#BEFF46]/25 bg-[#BEFF46]/[0.08] text-[#BEFF46]">
              {mode === "register" ? (
                <UserPlus className="h-5 w-5" />
              ) : (
                <LogIn className="h-5 w-5" />
              )}
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#BEFF46]">
                {t.accountEyebrow}
              </p>
              <h2
                id="auth-modal-title"
                className="font-display text-xl font-bold tracking-tight text-[#F5F5F5]"
              >
                {mode === "register" ? t.createAccount : t.signIn}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="cursor-pointer rounded-lg p-1.5 text-[#A1A1AA] transition-colors hover:bg-white/[0.06] hover:text-[#F5F5F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="mt-5 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-[#050608] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition-all ${
              mode === "login"
                ? "bg-[#BEFF46] text-[#050608]"
                : "text-[#A1A1AA] hover:text-[#F5F5F5]"
            }`}
          >
            {t.loginTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition-all ${
              mode === "register"
                ? "bg-[#BEFF46] text-[#050608]"
                : "text-[#A1A1AA] hover:text-[#F5F5F5]"
            }`}
          >
            {t.registerTab}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
              >
                {t.fullName}
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.fullNamePlaceholder}
                required
                minLength={2}
                maxLength={80}
                className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#52525B] focus:border-[#BEFF46]/70 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
            >
              {t.email}
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.emailPlaceholder}
              autoComplete="email"
              required
              className="w-full rounded-xl border border-white/[0.1] bg-[#050608] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#52525B] focus:border-[#BEFF46]/70 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
            >
              {t.password}
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? t.passwordMinPlaceholder : "••••••••"}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                required
                minLength={mode === "register" ? 8 : 1}
                className="w-full rounded-xl border border-white/[0.1] bg-[#050608] py-2.5 pr-10 pl-3.5 text-sm text-[#F5F5F5] placeholder-[#52525B] focus:border-[#BEFF46]/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? t.hidePassword : t.showPassword}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#71717A] hover:text-[#F5F5F5]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p
              className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-xl bg-[#BEFF46] px-4 py-3 text-sm font-semibold text-[#050608] shadow-[0_0_24px_-4px_rgba(190,255,70,0.45)] transition-all hover:bg-[#D0FF78] disabled:opacity-50"
          >
            {loading ? t.processing : mode === "register" ? t.submitRegister : t.submitLogin}
          </button>
        </form>
      </div>
    </div>
  );
}
