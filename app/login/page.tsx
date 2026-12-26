"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Mail, ShieldCheck, Waves } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Copy = {
  kicker: string;
  title: string;
  desc: string;
  email: string;
  emailPh: string;
  submit: string;
  sending: string;
  sentTitle: string;
  sentBody: string;
  notConfigured: string;
  invalidEmail: string;
  genericError: string;
  roleNote: string;
  back: string;
};

const COPY: Record<"gl" | "es" | "en", Copy> = {
  gl: {
    kicker: "Acceso · v3.0",
    title: "Entra na túa conta",
    desc: "Acceso sen contrasinal mediante unha ligazón máxica ao teu correo. Os roles (deportista, club, operador, admin) xestiónanse desde Supabase con RLS.",
    email: "Correo electrónico",
    emailPh: "ti@exemplo.gal",
    submit: "Enviar ligazón de acceso",
    sending: "Enviando…",
    sentTitle: "Revisa o teu correo",
    sentBody: "Se existe unha conta para {email}, recibirás unha ligazón máxica para entrar. Caduca en poucos minutos.",
    notConfigured: "A autenticación non está dispoñible: faltan as chaves públicas de Supabase neste despregamento.",
    invalidEmail: "Escribe un correo electrónico válido.",
    genericError: "Non se puido enviar a ligazón. Téntao de novo nun intre.",
    roleNote: "Os datos sensibles (saídas, reservas, SOS) están protexidos con políticas RLS no servidor.",
    back: "Volver ao inicio",
  },
  es: {
    kicker: "Acceso · v3.0",
    title: "Entra en tu cuenta",
    desc: "Acceso sin contraseña mediante un enlace mágico a tu correo. Los roles (deportista, club, operador, admin) se gestionan desde Supabase con RLS.",
    email: "Correo electrónico",
    emailPh: "tu@ejemplo.es",
    submit: "Enviar enlace de acceso",
    sending: "Enviando…",
    sentTitle: "Revisa tu correo",
    sentBody: "Si existe una cuenta para {email}, recibirás un enlace mágico para entrar. Caduca en pocos minutos.",
    notConfigured: "La autenticación no está disponible: faltan las claves públicas de Supabase en este despliegue.",
    invalidEmail: "Escribe un correo electrónico válido.",
    genericError: "No se pudo enviar el enlace. Inténtalo de nuevo en unos segundos.",
    roleNote: "Los datos sensibles (salidas, reservas, SOS) están protegidos con políticas RLS en el servidor.",
    back: "Volver al inicio",
  },
  en: {
    kicker: "Sign in · v3.0",
    title: "Sign in to your account",
    desc: "Passwordless sign-in with a magic link sent to your email. Roles (athlete, club, operator, admin) are managed in Supabase with RLS.",
    email: "Email address",
    emailPh: "you@example.com",
    submit: "Send sign-in link",
    sending: "Sending…",
    sentTitle: "Check your inbox",
    sentBody: "If an account exists for {email}, you will receive a magic link to sign in. It expires in a few minutes.",
    notConfigured: "Authentication is not available: public Supabase keys are missing in this deployment.",
    invalidEmail: "Enter a valid email address.",
    genericError: "The link could not be sent. Please try again in a moment.",
    roleNote: "Sensitive data (outings, bookings, SOS) is protected by RLS policies on the server.",
    back: "Back to home",
  },
};

function pickLocale(): "gl" | "es" | "en" {
  if (typeof window === "undefined") return "es";
  try {
    const stored = window.localStorage.getItem("piragu-settings");
    if (stored) {
      const parsed = JSON.parse(stored) as { locale?: string };
      if (parsed.locale === "gl" || parsed.locale === "es" || parsed.locale === "en") return parsed.locale;
    }
  } catch {
    // sin preferencias guardadas
  }
  return "es";
}

function safeNextPath(raw: string | null): string {
  if (!raw) return "/dashboard";
  // Solo rutas internas relativas (evita open redirect).
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("://") || raw.includes("\\")) return "/dashboard";
  return raw;
}

export default function LoginPage() {
  const [locale] = useState<"gl" | "es" | "en">(pickLocale);
  const copy = COPY[locale];
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextPath] = useState<string>(() => {
    if (typeof window === "undefined") return "/dashboard";
    return safeNextPath(new URLSearchParams(window.location.search).get("next"));
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (busy) return;
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean) || clean.length > 254) {
      setError(copy.invalidEmail);
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError(copy.notConfigured);
      return;
    }
    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: clean,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          shouldCreateUser: true,
        },
      });
      if (authError) {
        setError(copy.genericError);
      } else {
        setSent(true);
      }
    } catch {
      setError(copy.genericError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col px-4 py-14 sm:px-6">
      <div className="mb-6 flex items-center gap-2 text-white">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-electric/10 text-cyan-electric ring-1 ring-cyan-electric/25">
          <Waves size={20} />
        </span>
        <span className="text-lg font-bold">
          PIRAGU <span className="text-cyan-electric">AI</span> 360
        </span>
      </div>

      {sent ? (
        <section
          className="rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-6 text-emerald-50"
          data-testid="login-sent"
          aria-live="polite"
        >
          <CheckCircle2 size={26} className="mb-2 text-emerald-300" />
          <h1 className="text-xl font-bold text-white">{copy.sentTitle}</h1>
          <p className="mt-2 text-sm leading-relaxed text-emerald-50/85">
            {copy.sentBody.replace("{email}", email.trim().toLowerCase())}
          </p>
        </section>
      ) : (
        <section className="rounded-2xl border border-white/10 bg-ocean-800/50 p-6">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-cyan-electric">{copy.kicker}</p>
          <h1 className="text-2xl font-bold text-white">{copy.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-white/60">{copy.desc}</p>

          {!isSupabaseConfigured() && (
            <p
              className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-100"
              data-testid="login-not-configured"
            >
              {copy.notConfigured}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3" noValidate>
            <label className="block text-sm">
              <span className="text-white/70">{copy.email}</span>
              <div className="relative mt-1">
                <Mail size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/55" />
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={copy.emailPh}
                  className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-9 pr-3 text-white outline-none focus:border-cyan-electric/50"
                  required
                />
              </div>
            </label>
            {error && (
              <p
                role="alert"
                data-testid="login-error"
                className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              data-testid="login-submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 transition hover:bg-cyan-glow disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy && <Loader2 size={14} className="animate-spin" />}
              {busy ? copy.sending : copy.submit}
            </button>
          </form>

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-white/55">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-emerald-300/80" />
            {copy.roleNote}
          </p>
        </section>
      )}

      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-cyan-electric"
      >
        <ArrowLeft size={14} /> {copy.back}
      </Link>
    </div>
  );
}
