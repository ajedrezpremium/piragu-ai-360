"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Database,
  MapPin,
  RefreshCw,
  Ship,
  TrendingUp,
} from "lucide-react";
import { useSettings } from "@/components/SettingsProvider";
import { cn } from "@/lib/utils";

type PanelData = {
  generatedAt: string;
  persistence: "supabase" | "memory";
  checkins: { active: number; delayed: number; returned24h: number; total24h: number };
  bookings: { requested: number; confirmed: number; cancelled: number; estimatedRevenue: number; upcoming7d: number };
  sos: { active: number; last24h: number };
  beacons: { total: number; byStatus: Record<string, number> };
};

const COPY = {
  gl: {
    kicker: "Panel de club e operador",
    title: "Datos reais da plataforma",
    desc: "Recuentos agregados de saídas, reservas e SOS. Sen datos persoais.",
    supabase: "Supabase · persistencia real",
    memory: "Memoria do servidor (demo)",
    refresh: "Actualizar",
    updated: "Actualizado",
    loading: "Cargando indicadores…",
    error: "Non se puideron cargar os indicadores.",
    retry: "Reintentar",
    active: "Saídas na auga",
    activeNote: (n: number) => `${n} en retraso`,
    returned: "Regresos 24 h",
    returnedNote: (n: number) => `${n} saídas rexistradas`,
    requested: "Reservas pendentes",
    requestedNote: (n: number) => `${n} nos próximos 7 días`,
    confirmed: "Reservas confirmadas",
    confirmedNote: (n: number) => `${n} canceladas`,
    revenue: "Ingresos estimados",
    revenueNote: "Só reservas confirmadas",
    sos: "SOS activos",
    sosNote: (n: number) => `${n} nas últimas 24 h`,
    beacons: "Balizas GPS",
    beaconsNote: "Rexistro na base",
  },
  es: {
    kicker: "Panel de club y operador",
    title: "Datos reales de la plataforma",
    desc: "Recuentos agregados de salidas, reservas y SOS. Sin datos personales.",
    supabase: "Supabase · persistencia real",
    memory: "Memoria del servidor (demo)",
    refresh: "Actualizar",
    updated: "Actualizado",
    loading: "Cargando indicadores…",
    error: "No se pudieron cargar los indicadores.",
    retry: "Reintentar",
    active: "Salidas en el agua",
    activeNote: (n: number) => `${n} en retraso`,
    returned: "Regresos 24 h",
    returnedNote: (n: number) => `${n} salidas registradas`,
    requested: "Reservas pendientes",
    requestedNote: (n: number) => `${n} en los próximos 7 días`,
    confirmed: "Reservas confirmadas",
    confirmedNote: (n: number) => `${n} canceladas`,
    revenue: "Ingresos estimados",
    revenueNote: "Solo reservas confirmadas",
    sos: "SOS activos",
    sosNote: (n: number) => `${n} en las últimas 24 h`,
    beacons: "Balizas GPS",
    beaconsNote: "Registro en la base",
  },
  en: {
    kicker: "Club & operator panel",
    title: "Real platform data",
    desc: "Aggregated counts of departures, bookings and SOS. No personal data.",
    supabase: "Supabase · real persistence",
    memory: "Server memory (demo)",
    refresh: "Refresh",
    updated: "Updated",
    loading: "Loading indicators…",
    error: "The indicators could not be loaded.",
    retry: "Retry",
    active: "Boats on the water",
    activeNote: (n: number) => `${n} overdue`,
    returned: "Returns 24 h",
    returnedNote: (n: number) => `${n} departures logged`,
    requested: "Pending bookings",
    requestedNote: (n: number) => `${n} in the next 7 days`,
    confirmed: "Confirmed bookings",
    confirmedNote: (n: number) => `${n} cancelled`,
    revenue: "Estimated revenue",
    revenueNote: "Confirmed bookings only",
    sos: "Active SOS",
    sosNote: (n: number) => `${n} in the last 24 h`,
    beacons: "GPS beacons",
    beaconsNote: "Stored in the database",
  },
} as const;

function localeTag(locale: string): string {
  return locale === "gl" ? "gl-ES" : locale === "en" ? "en-GB" : "es-ES";
}

export function RealKpiPanel() {
  const { settings } = useSettings();
  const copy = COPY[settings.locale as keyof typeof COPY] ?? COPY.es;
  const [data, setData] = useState<PanelData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/panel", { cache: "no-store" });
      const payload = (await res.json().catch(() => null)) as (PanelData & { ok?: boolean }) | null;
      if (!res.ok || !payload?.ok || typeof payload.checkins?.active !== "number") throw new Error("panel");
      setData(payload);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const tag = localeTag(settings.locale);
  const time = data
    ? new Date(data.generatedAt).toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit" })
    : "";
  const eur = (v: number) => new Intl.NumberFormat(tag, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

  const cards = data
    ? [
        { icon: Ship, label: copy.active, value: String(data.checkins.active), note: copy.activeNote(data.checkins.delayed) },
        { icon: CheckCircle2, label: copy.returned, value: String(data.checkins.returned24h), note: copy.returnedNote(data.checkins.total24h) },
        { icon: CalendarClock, label: copy.requested, value: String(data.bookings.requested), note: copy.requestedNote(data.bookings.upcoming7d) },
        { icon: CalendarCheck, label: copy.confirmed, value: String(data.bookings.confirmed), note: copy.confirmedNote(data.bookings.cancelled) },
        { icon: TrendingUp, label: copy.revenue, value: eur(data.bookings.estimatedRevenue), note: copy.revenueNote },
        { icon: AlertTriangle, label: copy.sos, value: String(data.sos.active), note: copy.sosNote(data.sos.last24h) },
        { icon: MapPin, label: copy.beacons, value: String(data.beacons.total), note: copy.beaconsNote },
      ]
    : [];

  return (
    <section
      className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5"
      aria-label={copy.title}
      data-testid="real-kpi-panel"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-cyan-electric">{copy.kicker}</p>
          <h2 className="mt-1 text-lg font-semibold text-white">{copy.title}</h2>
          <p className="mt-1 text-sm text-white/55">{copy.desc}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {data && (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px]",
                data.persistence === "supabase"
                  ? "border-cyan-electric/25 bg-cyan-electric/10 text-cyan-electric"
                  : "border-amber-400/25 bg-amber-400/10 text-amber-200"
              )}
              data-testid="panel-persistence"
            >
              <Database size={11} />
              {data.persistence === "supabase" ? copy.supabase : copy.memory}
            </span>
          )}
          {data && (
            <span className="text-[11px] text-white/45">
              {copy.updated} {time}
            </span>
          )}
          <button
            type="button"
            onClick={() => void load()}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/75 transition hover:border-cyan-electric/30 hover:text-cyan-electric disabled:opacity-50"
          >
            <RefreshCw size={12} className={cn(refreshing && "animate-spin")} />
            {copy.refresh}
          </button>
        </div>
      </div>

      {loading && !data && <p className="mt-4 text-sm text-white/50">{copy.loading}</p>}

      {error && !data && (
        <div className="mt-4 flex items-center gap-3 text-sm text-amber-200">
          <AlertTriangle size={16} className="text-amber-300" />
          {copy.error}
          <button type="button" onClick={() => void load()} className="rounded-lg border border-amber-400/40 px-3 py-1 text-xs">
            {copy.retry}
          </button>
        </div>
      )}

      {data && (
        <div className="mt-4 grid gap-3 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-white/50">
                  <Icon size={12} className="text-cyan-electric/80" />
                  {c.label}
                </div>
                <div className="mt-1 text-xl font-bold text-white">{c.value}</div>
                <div className="text-[10px] text-white/40">{c.note}</div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
