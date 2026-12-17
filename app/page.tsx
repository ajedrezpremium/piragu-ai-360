"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  Landmark,
  Shield,
  Wrench,
  Compass,
  ArrowRight,
  Wind,
  Thermometer,
  AlertTriangle,
  Waves,
  MapPin,
  ChevronRight,
  User,
  Users,
  Ship,
  Building2,
} from "lucide-react";
import { riosEstado, kpis } from "@/lib/data/mock";
import { cn } from "@/lib/utils";

const modules = [
  {
    href: "/rendimiento",
    icon: Activity,
    tag: "Desafío BFSport 1",
    title: "Análise técnica do rendemento",
    desc: "Vídeo/GPX, métricas de palada, cadencia, simetría y feedback IA accionable.",
    color: "from-cyan-electric/20 to-transparent",
    accent: "text-cyan-electric",
  },
  {
    href: "/clubes",
    icon: Landmark,
    tag: "Desafío BFSport 2",
    title: "Xestión dixital de entidades náuticas",
    desc: "Licencias, cuotas, calendario de regatas y generador de comunicados y actas.",
    color: "from-blue-400/20 to-transparent",
    accent: "text-blue-300",
  },
  {
    href: "/seguridad",
    icon: Shield,
    tag: "Desafío BFSport 3",
    title: "Seguridade e control na auga",
    desc: "Control de salidas en tiempo real, alertas meteorológicas y protocolo SOS.",
    color: "from-emerald-400/20 to-transparent",
    accent: "text-emerald-300",
  },
  {
    href: "/inventario",
    icon: Wrench,
    tag: "Desafío BFSport 4",
    title: "Inventario e xestión do material",
    desc: "Catálogo de flota, estados, ficha QR por embarcación e historial de incidencias.",
    color: "from-amber-400/20 to-transparent",
    accent: "text-amber-300",
  },
  {
    href: "/turismo",
    icon: Compass,
    tag: "Desafío BFSport 5",
    title: "Acceso á práctica e turismo náutico",
    desc: "Rutas por Galicia, dificultad, mareas óptimas y reservas con clubes locales.",
    color: "from-rose-400/20 to-transparent",
    accent: "text-rose-300",
  },
];

const profiles = [
  { id: "deportista", label: "Deportista / Entrenador", icon: User, href: "/rendimiento", note: "Mide tu palada y mejora tu rendimiento." },
  { id: "club", label: "Club / Directiva", icon: Users, href: "/clubes", note: "Gestiona licencias, cuotas y comunicación." },
  { id: "turista", label: "Turista Náutico", icon: Ship, href: "/turismo", note: "Descubre rutas seguras por las rías gallegas." },
  { id: "federacion", label: "Federación", icon: Building2, href: "/dashboard", note: "Visión global operativa y KPIs en tiempo real." },
] as const;

type ProfileId = (typeof profiles)[number]["id"];

export default function HomePage() {
  const [profile, setProfile] = useState<ProfileId>("deportista");
  const selectedProfile = profiles.find((p) => p.id === profile)!;

  return (
    <div className="bg-ocean-900">
      {/* HERO */}
      <section className="hero-cover relative overflow-hidden border-b border-white/10">
        {/* Background layers */}
        <div className="absolute inset-0 bg-ocean-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-cover.jpg"
            alt="Piragüismo en aguas abiertas"
            className="h-full w-full object-cover object-center opacity-45"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-ocean-900/95 via-ocean-900/75 to-ocean-900/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-900 via-ocean-900/20 to-ocean-900/40" />
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: "radial-gradient(ellipse 80% 60% at 70% 40%, rgba(0,212,255,0.20), transparent 60%), radial-gradient(ellipse 50% 40% at 20% 80%, rgba(0,100,180,0.18), transparent 60%)"
        }} />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-electric/50 to-transparent" />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-electric/30 bg-cyan-electric/10 px-3 py-1 text-xs text-cyan-electric mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-electric animate-pulse" />
              Plataforma agéntica · Demo v1.0
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              PIRAGU <span className="text-cyan-electric">AI</span> 360
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/75 leading-relaxed">
              La plataforma oficial de innovación para la{" "}
              <span className="text-white">Federación Galega de Piragüismo</span> y{" "}
              <span className="text-white">Business Factory Sport</span>. 
              Cinco módulos estratégicos, un agente inteligente. Todo en gallego, español e inglés.
            </p>

            {/* Profile selector */}
            <div className="mt-8">
              <p className="text-xs uppercase tracking-[0.2em] text-white/50 mb-3">Entra como</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {profiles.map((p) => {
                  const Icon = p.icon;
                  const active = p.id === profile;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setProfile(p.id)}
                      className={cn(
                        "flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition",
                        active
                          ? "border-cyan-electric/50 bg-cyan-electric/10 text-white shadow-glow"
                          : "border-white/10 bg-white/5 text-white/70 hover:border-white/25 hover:bg-white/8"
                      )}
                    >
                      <Icon size={18} className={active ? "text-cyan-electric" : "text-white/60"} />
                      <span className="text-xs font-medium leading-tight">{p.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <Link
                  href={selectedProfile.href}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-5 py-3 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition shadow-glow"
                >
                  Entrar como {selectedProfile.label}
                  <ArrowRight size={16} />
                </Link>
                <p className="text-sm text-white/50">{selectedProfile.note}</p>
              </div>
            </div>

            {/* Quick stats */}
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: "Clubes federados", value: kpis.clubesFederados },
                { label: "Licencias activas", value: kpis.licenciasActivas },
                { label: "Embarcaciones en agua", value: kpis.embarcacionesEnAgua },
                { label: "Reservas hoy", value: kpis.reservasHoy },
              ].map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-bold text-white">{s.value}</div>
                  <div className="text-[11px] text-white/50 leading-tight mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Rías panel */}
          <div className="relative">
            <div className="rounded-2xl border border-white/10 bg-ocean-800/60 backdrop-blur-sm p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Waves className="text-cyan-electric" size={18} />
                    <h2 className="font-semibold text-white">Estado en vivo · Rías de Galicia</h2>
                  </div>
                  <p className="text-xs text-white/45 mt-1">Datos demo · Conecta MeteoGalicia en producción</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 text-[10px] text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  EN VIVO
                </span>
              </div>

              <div className="space-y-2.5">
                {riosEstado.map((r) => (
                  <div
                    key={r.nombre}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5 hover:bg-white/[0.06] transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-white truncate">{r.nombre}</span>
                        <StatusPill estado={r.estado} />
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-white/45 mt-0.5">
                        <MapPin size={10} />
                        <span>{r.zona}</span>
                        <span className="text-white/20">·</span>
                        <span>oleaje {r.oleaje}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-white/70 shrink-0">
                      <span className="inline-flex items-center gap-1" title="Viento">
                        <Wind size={13} className="text-cyan-electric/70" />
                        {r.viento} <span className="text-white/40">km/h</span>
                      </span>
                      <span className="inline-flex items-center gap-1" title="Temperatura agua">
                        <Thermometer size={13} className="text-cyan-electric/70" />
                        {r.tempAgua}<span className="text-white/40">°C</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-lg border border-rescue/30 bg-rescue/10 px-3 py-2.5 text-xs text-orange-200">
                <AlertTriangle size={14} className="mt-0.5 shrink-0 text-rescue" />
                <p>
                  <span className="font-semibold text-rescue">Alerta Costa da Morte:</span> viento 28 km/h y oleaje 1.4 m. Se recomienda no salir al mar. Consulta MeteoGalicia.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MODULES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">Business Factory Sport</p>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">5 módulos estratégicos</h2>
            <p className="mt-3 max-w-2xl text-white/60">
              Una solución integral para los desafíos reales del piragüismo gallego: rendimiento, gestión, seguridad, material y turismo.
            </p>
          </div>
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-cyan-electric hover:text-cyan-glow transition self-start">
            Ver dashboard unificado <ChevronRight size={16} />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.href}
                href={m.href}
                className="group relative flex flex-col rounded-2xl border border-white/10 bg-ocean-800/40 p-5 hover:border-cyan-electric/40 hover:bg-ocean-800/70 transition-all duration-300"
              >
                <div className={cn("absolute inset-0 rounded-2xl bg-gradient-to-b opacity-0 group-hover:opacity-100 transition", m.color)} />
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className={cn("inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10", m.accent)}>
                      <Icon size={20} />
                    </div>
                    <ArrowRight size={16} className="text-white/20 group-hover:text-cyan-electric group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/40 mb-2">{m.tag}</p>
                  <h3 className="font-semibold text-white leading-snug mb-2">{m.title}</h3>
                  <p className="text-sm text-white/55 leading-relaxed">{m.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* AGENT BANNER */}
      <section className="border-y border-white/10 bg-ocean-950/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 flex flex-col lg:flex-row items-center gap-8">
          <div className="flex-1">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">Agente agéntico</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Un cerebro, cinco especialistas. <span className="text-cyan-electric">PIRAGU AI.</span>
            </h2>
            <p className="mt-3 text-white/65 max-w-2xl leading-relaxed">
              El orquestador detecta tu intención y te conecta con el subagente adecuado: rendimiento, gestión de club, seguridad, inventario o turismo. 
              Responde en gallego, español o inglés. Motor LLM con fallback gratuito (Groq → Gemini → OpenRouter → Grok).
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["🛶 Orquestador", "📈 Biomecánica", "🏛️ Club Ops", "🛟 Safety Guardian", "🔧 Fleet Manager", "🧭 Tourism"].map((t) => (
                <span key={t} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="shrink-0 text-center lg:text-right">
            <div className="inline-flex flex-col items-center gap-3 rounded-2xl border border-cyan-electric/20 bg-cyan-electric/5 p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-electric text-ocean-950 shadow-glow">
                <Waves size={28} />
              </div>
              <div>
                <p className="font-semibold text-white">PIRAGU AI</p>
                <p className="text-xs text-white/50">Siempre disponible en la esquina ↘</p>
              </div>
              <p className="text-[11px] text-cyan-electric/80 max-w-[200px]">
                Pulsa el botón flotante para hablar con el agente ahora mismo.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatusPill({ estado }: { estado: "óptimo" | "precaución" | "alerta" }) {
  const styles = {
    "óptimo": "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
    "precaución": "bg-amber-400/10 text-amber-300 border-amber-400/20",
    "alerta": "bg-rescue/10 text-orange-300 border-rescue/30",
  } as const;
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize", styles[estado])}>
      {estado}
    </span>
  );
}
