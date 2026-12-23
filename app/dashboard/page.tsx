"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  Landmark,
  Shield,
  Wrench,
  Compass,
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Ship,
  Package,
  CalendarCheck,
  Users,
  ArrowUpRight,
  TrendingUp,
  BookOpen,
  Images,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { kpis, embarcacionesEnAgua, riosEstado, inventarioMaterial } from "@/lib/data/mock";
import { BALIZAS_INICIALES, ZONAS_PELIGROSAS } from "@/lib/data/balizas";
import { useSettings } from "@/components/SettingsProvider";
import { RealKpiPanel } from "@/components/RealKpiPanel";

const COPY = {
  gl: { kicker:"Centro de mando", title:"Panel unificado", desc:"Visión operativa en tempo real · Fegapiraguismo / BFSport", water:"Control na auga", weather:"Alertas meteorolóxicas", quick:"Accesos rápidos", see:"Ver", seeMod:"Ver módulo" },
  es: { kicker:"Centro de mando", title:"Panel unificado", desc:"Visión operativa en tiempo real · Fegapiraguismo / BFSport", water:"Control en agua", weather:"Alertas meteorológicas", quick:"Accesos rápidos", see:"Ver", seeMod:"Ver módulo" },
  en: { kicker:"Command center", title:"Unified dashboard", desc:"Real-time operational view · Fegapiraguismo / BFSport", water:"Water control", weather:"Weather alerts", quick:"Quick access", see:"View", seeMod:"View module" },
} as const;

const navItems = [
  { href: "/dashboard", label: "Panel general", icon: LayoutDashboard },
  { href: "/rendimiento", label: "Rendimiento", icon: Activity },
  { href: "/clubes", label: "Clubes", icon: Landmark },
  { href: "/seguridad", label: "Seguridad", icon: Shield },
  { href: "/balizas", label: "Balizas GPS", icon: MapPin },
  { href: "/inventario", label: "Inventario", icon: Wrench },
  { href: "/turismo", label: "Turismo", icon: Compass },
  { href: "/directorio", label: "Directorio", icon: BookOpen },
  { href: "/galeria", label: "Galería", icon: Images },
];

export default function DashboardPage() {
  const { settings } = useSettings();
  const copy = COPY[settings.locale];
  const [collapsed, setCollapsed] = useState(false);

  const alertas = riosEstado.filter((r) => r.estado !== "óptimo");
  const materialOperativo = inventarioMaterial.filter((m) => m.estado === "Operativo" || m.estado === "En uso").length;
  const balizasActivas = BALIZAS_INICIALES.filter((b) => b.estado !== "sin_senal").length;

  return (
    <div className="mx-auto max-w-[1600px] px-4 sm:px-6 py-6">
      <div className="flex gap-6">
        {/* Sidebar */}
        <aside
          className={cn(
            "shrink-0 rounded-2xl border border-white/10 bg-ocean-800/40 backdrop-blur-sm transition-all duration-300 self-start sticky top-20",
            collapsed ? "w-[72px]" : "w-64"
          )}
        >
          <div className="flex items-center justify-between p-3 border-b border-white/10">
            {!collapsed && (
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50 px-2">
                Módulos
              </span>
            )}
            <button
              onClick={() => setCollapsed((v) => !v)}
              className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-md text-white/60 hover:bg-white/10 hover:text-white"
              aria-label={collapsed ? "Expandir sidebar" : "Colapsar sidebar"}
              title={collapsed ? "Expandir" : "Colapsar"}
            >
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>
          <nav className="p-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/dashboard";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition",
                    active
                      ? "bg-cyan-electric/10 text-cyan-electric"
                      : "text-white/70 hover:bg-white/5 hover:text-white",
                    collapsed && "justify-center px-0"
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={18} className="shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </nav>
          {!collapsed && (
            <div className="m-3 mt-4 rounded-xl border border-cyan-electric/20 bg-cyan-electric/5 p-3">
              <p className="text-xs font-medium text-white">PIRAGU AI activo</p>
              <p className="mt-1 text-[11px] text-white/50 leading-relaxed">
                Usa el botón flotante para consultar al agente desde cualquier módulo.
              </p>
            </div>
          )}
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-1">{copy.kicker}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{copy.title}</h1>
            <p className="mt-1 text-sm text-white/55">{copy.desc}</p>
          </div>

          <div className="mb-6">
            <RealKpiPanel />
          </div>

          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 mb-6">
            <KpiCard
              label="Embarcaciones en agua"
              value={kpis.embarcacionesEnAgua}
              icon={<Ship size={18} />}
              tone="cyan"
              href="/seguridad"
              note="1 con retraso leve"
            />
            <KpiCard
              label="Balizas GPS activas"
              value={`${balizasActivas}/${BALIZAS_INICIALES.length}`}
              icon={<MapPin size={18} />}
              tone="blue"
              href="/balizas"
              note={`${ZONAS_PELIGROSAS.length} zonas peligrosas`}
            />
            <KpiCard
              label={copy.weather}
              value={kpis.alertasMeteorologicas}
              icon={<AlertTriangle size={18} />}
              tone="amber"
              href="/seguridad"
              note="Costa da Morte / Vigo"
            />
            <KpiCard
              label="Material operativo"
              value={`${materialOperativo}/${kpis.materialTotal}`}
              icon={<Package size={18} />}
              tone="green"
              href="/inventario"
              note="2 en revisión/reparación"
            />
            <KpiCard
              label="Reservas turísticas hoy"
              value={kpis.reservasHoy}
              icon={<CalendarCheck size={18} />}
              tone="rose"
              href="/turismo"
              note="Rías Baixas lidera"
            />
            <KpiCard
              label="Licencias activas"
              value={kpis.licenciasActivas}
              icon={<Users size={18} />}
              tone="blue"
              href="/clubes"
              note={`${kpis.clubesFederados} clubes federados`}
            />
          </div>

          {/* Panels */}
          <div className="grid gap-6 xl:grid-cols-2">
            {/* Embarcaciones en agua */}
            <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Shield size={18} className="text-cyan-electric" />
                  <h2 className="font-semibold text-white">{copy.water}</h2>
                </div>
                <Link href="/seguridad" className="text-xs text-cyan-electric hover:underline inline-flex items-center gap-1">
                  {copy.seeMod} <ArrowUpRight size={12} />
                </Link>
              </div>
              <div className="space-y-2">
                {embarcacionesEnAgua.map((e) => (
                  <div key={e.id} className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.03] border border-white/5 px-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">{e.deportista}</p>
                      <p className="text-[11px] text-white/45 truncate">{e.embarcacion} · {e.zona}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] text-white/50">{e.salida} → {e.regresoEstimado}</span>
                      <StatusBadge status={e.estado} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Alertas + Inventario */}
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={18} className="text-amber-300" />
                    <h2 className="font-semibold text-white">{copy.weather}</h2>
                  </div>
                  <Link href="/seguridad" className="text-xs text-cyan-electric hover:underline inline-flex items-center gap-1">
                    Ver <ArrowUpRight size={12} />
                  </Link>
                </div>
                <div className="space-y-2">
                  {alertas.map((r) => (
                    <div key={r.nombre} className={cn(
                      "flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm",
                      r.estado === "alerta"
                        ? "border-rescue/30 bg-rescue/10"
                        : "border-amber-400/20 bg-amber-400/5"
                    )}>
                      <div>
                        <p className="text-white font-medium">{r.nombre}</p>
                        <p className="text-[11px] text-white/55">{r.zona} · viento {r.viento} km/h · oleaje {r.oleaje}</p>
                      </div>
                      <span className={cn(
                        "text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-full",
                        r.estado === "alerta" ? "bg-rescue/20 text-orange-200" : "bg-amber-400/20 text-amber-200"
                      )}>
                        {r.estado}
                      </span>
                    </div>
                  ))}
                  {alertas.length === 0 && <p className="text-sm text-white/50">Sin alertas activas.</p>}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={18} className="text-emerald-300" />
                    <h2 className="font-semibold text-white">{copy.quick}</h2>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { href: "/rendimiento", label: "Analizar sesión", icon: Activity },
                    { href: "/clubes", label: "Gestionar licencias", icon: Landmark },
                    { href: "/seguridad", label: "Registrar salida", icon: Shield },
                    { href: "/turismo", label: "Reservar actividad", icon: Compass },
                    { href: "/balizas", label: "Ver balizas GPS", icon: MapPin },
                    { href: "/directorio", label: "Explorar directorio", icon: BookOpen },
                    { href: "/galeria", label: "Abrir galería", icon: Images },
                  ].map((a) => {
                    const Icon = a.icon;
                    return (
                      <Link key={a.href} href={a.href} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white/75 hover:text-cyan-electric hover:border-cyan-electric/30 transition">
                        <Icon size={15} className="text-cyan-electric/70" />
                        {a.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon,
  tone,
  href,
  note,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  tone: "cyan" | "amber" | "green" | "rose" | "blue";
  href: string;
  note: string;
}) {
  const tones = {
    cyan: "text-cyan-electric bg-cyan-electric/10 ring-cyan-electric/20",
    amber: "text-amber-300 bg-amber-400/10 ring-amber-400/20",
    green: "text-emerald-300 bg-emerald-400/10 ring-emerald-400/20",
    rose: "text-rose-300 bg-rose-400/10 ring-rose-400/20",
    blue: "text-blue-300 bg-blue-400/10 ring-blue-400/20",
  };
  return (
    <Link href={href} className="rounded-2xl border border-white/10 bg-ocean-800/40 p-4 hover:border-white/20 hover:bg-ocean-800/60 transition group">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-white/55 leading-tight">{label}</p>
          <p className="mt-2 text-2xl font-bold text-white">{value}</p>
          <p className="mt-1 text-[11px] text-white/40">{note}</p>
        </div>
        <div className={cn("inline-flex h-9 w-9 items-center justify-center rounded-lg ring-1", tones[tone])}>
          {icon}
        </div>
      </div>
    </Link>
  );
}

function StatusBadge({ status }: { status: "en agua" | "retraso" | "regresado" }) {
  const map = {
    "en agua": "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
    "retraso": "bg-rescue/10 text-orange-300 border-rescue/30",
    "regresado": "bg-white/10 text-white/60 border-white/10",
  } as const;
  return (
    <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize", map[status])}>
      {status}
    </span>
  );
}
