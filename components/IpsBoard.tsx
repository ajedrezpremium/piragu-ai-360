"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  ChevronDown,
  CloudSun,
  Droplets,
  Eye,
  RefreshCw,
  Thermometer,
  Waves,
  Wind,
} from "lucide-react";
import { useSettings } from "@/components/SettingsProvider";
import { useIps, type IpsState } from "@/lib/client/use-ips";
import {
  IPS_LEVELS,
  IPS_LEGEND,
  describeFactor,
  weatherCodeLabel,
  type IpsLevel,
  type IpsLocale,
  type ZoneIpsPayload,
} from "@/lib/safety/ips";
import { ZONE_KIND_LABEL } from "@/lib/safety/zones";
import { cn } from "@/lib/utils";

type Copy = {
  title: string;
  subtitle: string;
  updated: string;
  refreshing: string;
  refresh: string;
  incomplete: string;
  why: string;
  provider: string;
  overrideBy: string;
  expired: string;
  loadErrorTitle: string;
  loadErrorDesc: string;
  stale: string;
  retry: string;
  compactDetail: string;
  none: string;
  officialPending: string;
  officialTitle: string;
  officialNone: string;
  officialUntil: string;
};

const COPY: Record<IpsLocale, Copy> = {
  gl: {
    title: "Índice de Perigosidade de Saída (IPS)",
    subtitle:
      "Orientación por zona con vento, refachos, ondada e visibilidade reais. O nivel é o máximo entre a meteoroloxía e o risco propio da zona.",
    updated: "Actualizado",
    refreshing: "Actualizando…",
    refresh: "Actualizar",
    incomplete: "incompleto",
    why: "Por que este nivel?",
    provider: "Fonte",
    overrideBy: "Anulación manual",
    expired: "Informe desactualizado",
    loadErrorTitle: "IPS non dispoñible",
    loadErrorDesc:
      "Non foi posible obter os datos meteorolóxicos. Non se mostra ningún nivel antigo como se fose actual: consulta MeteoGalicia ou AEMET antes de saír.",
    stale: "Non se puido actualizar. Os datos mostrados son os últimos recibidos e poden estar desactualizados.",
    retry: "Reintentar",
    compactDetail: "Ver detalle por zona",
    none: "Sen zonas para mostrar",
    officialPending: "Avisos oficiais non dispoñibles agora mesmo",
    officialTitle: "Avisos oficiais AEMET",
    officialNone: "Sen avisos oficiais activos para Galicia",
    officialUntil: "ata",
  },
  es: {
    title: "Índice de Peligrosidad de Salida (IPS)",
    subtitle:
      "Orientación por zona con viento, rachas, oleaje y visibilidad reales. El nivel es el máximo entre la meteorología y el riesgo propio de la zona.",
    updated: "Actualizado",
    refreshing: "Actualizando…",
    refresh: "Actualizar",
    incomplete: "incompleto",
    why: "¿Por qué este nivel?",
    provider: "Fuente",
    overrideBy: "Anulación manual",
    expired: "Informe desactualizado",
    loadErrorTitle: "IPS no disponible",
    loadErrorDesc:
      "No fue posible obtener los datos meteorológicos. No se muestra ningún nivel antiguo como si fuera actual: consulta MeteoGalicia o AEMET antes de salir.",
    stale: "No se pudo actualizar. Los datos mostrados son los últimos recibidos y pueden estar desactualizados.",
    retry: "Reintentar",
    compactDetail: "Ver detalle por zona",
    none: "No hay zonas para mostrar",
    officialPending: "Avisos oficiales no disponibles ahora mismo",
    officialTitle: "Avisos oficiales AEMET",
    officialNone: "Sin avisos oficiales activos para Galicia",
    officialUntil: "hasta",
  },
  en: {
    title: "Departure Hazard Index (IPS)",
    subtitle:
      "Per-zone guidance using real wind, gusts, waves and visibility. The level is the highest of the weather level and the zone's own risk level.",
    updated: "Updated",
    refreshing: "Refreshing…",
    refresh: "Refresh",
    incomplete: "incomplete",
    why: "Why this level?",
    provider: "Source",
    overrideBy: "Manual override",
    expired: "Outdated report",
    loadErrorTitle: "IPS unavailable",
    loadErrorDesc:
      "Weather data could not be fetched. No old level is shown as if it were current: check MeteoGalicia or AEMET before heading out.",
    stale: "Could not refresh. The data shown is the last received and may be outdated.",
    retry: "Retry",
    compactDetail: "See per-zone detail",
    none: "No zones to display",
    officialPending: "Official warnings unavailable right now",
    officialTitle: "Official AEMET warnings",
    officialNone: "No active official warnings for Galicia",
    officialUntil: "until",
  },
};

const LEVEL_STYLE: Record<IpsLevel, string> = {
  1: "border-amber-400/30 bg-amber-400/10",
  2: "border-orange-400/40 bg-orange-500/15",
  3: "border-rose-500/50 bg-rose-500/20",
};

const LEVEL_TEXT: Record<IpsLevel, string> = {
  1: "text-amber-300",
  2: "text-orange-300",
  3: "text-rose-300",
};

const LEVEL_BADGE: Record<IpsLevel, string> = {
  1: "border-amber-400/40 bg-amber-400/15 text-amber-200",
  2: "border-orange-400/40 bg-orange-500/20 text-orange-200",
  3: "border-rose-400/50 bg-rose-500/25 text-rose-100",
};

const SEVERITY_CHIP: Record<"amarilla" | "naranja" | "roja", string> = {
  amarilla: "border-amber-400/40 bg-amber-400/15 text-amber-200",
  naranja: "border-orange-400/40 bg-orange-500/20 text-orange-200",
  roja: "border-rose-400/50 bg-rose-500/25 text-rose-100",
};

/** Traduce el evento CAP de Meteoalarm a una etiqueta corta localizada. */
export function officialEventLabel(event: string, locale: IpsLocale): string {
  const e = event.toLowerCase();
  const table: Array<[RegExp, [string, string, string]]> = [
    [/coast/, ["Aviso costeiro", "Aviso costero", "Coastal warning"]],
    [/wind/, ["Aviso por vento", "Aviso por viento", "Wind warning"]],
    [/fog/, ["Aviso por néboa", "Aviso por niebla", "Fog warning"]],
    [/rain/, ["Aviso por choiva", "Aviso por lluvia", "Rain warning"]],
    [/snow/, ["Aviso por neve", "Aviso por nieve", "Snow warning"]],
    [/thunder/, ["Aviso por trebón", "Aviso por tormenta", "Thunderstorm warning"]],
    [/high temperature|heat/, ["Aviso por calor", "Aviso por calor", "Heat warning"]],
    [/low temperature|cold/, ["Aviso por frío", "Aviso por frío", "Cold warning"]],
    [/avalanche/, ["Aviso por aludes", "Aviso por aludes", "Avalanche warning"]],
  ];
  for (const [re, labels] of table) if (re.test(e)) return locale === "gl" ? labels[0] : locale === "en" ? labels[2] : labels[1];
  return event;
}

export function formatIpsTime(iso: string | null | undefined, locale: IpsLocale): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  try {
    const tag = locale === "gl" ? "gl-ES" : locale === "es" ? "es-ES" : "en-GB";
    return new Intl.DateTimeFormat(tag, { hour: "2-digit", minute: "2-digit" }).format(d);
  } catch {
    return d.toISOString().slice(11, 16);
  }
}

function num(v: number | null | undefined, digits = 0): string {
  return typeof v === "number" && Number.isFinite(v) ? v.toFixed(digits) : "—";
}

type ViewProps = {
  ips: IpsState;
  variant?: "full" | "compact";
  zoneIds?: string[];
  className?: string;
  headingId?: string;
};

export function IpsBoardView({ ips, variant = "full", zoneIds, className, headingId }: ViewProps) {
  const { settings } = useSettings();
  const locale = settings.locale as IpsLocale;
  const copy = COPY[locale];
  const [openZone, setOpenZone] = useState<string | null>(null);

  const zones: ZoneIpsPayload[] = (ips.data?.zones ?? []).filter((z) => !zoneIds || zoneIds.includes(z.zone.id));
  const notes = ips.data?.notes;

  const updatedLabel = ips.data
    ? `${copy.updated} ${formatIpsTime(ips.data.fetchedAt, locale)} · ${copy.provider}: ${ips.data.source}`
    : "";

  if (variant === "compact") {
    return (
      <section
        className={cn("rounded-2xl border border-white/10 bg-ocean-800/40 p-4 sm:p-5", className)}
        aria-label={copy.title}
        data-testid="ips-compact"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CloudSun size={16} className="text-cyan-electric" />
            <h2 className="text-sm font-semibold text-white">{copy.title}</h2>
            {ips.loading && <span className="text-[11px] text-white/55">{copy.refreshing}</span>}
          </div>
          <div className="flex items-center gap-2">
            {updatedLabel && <span className="hidden text-[11px] text-white/55 sm:inline">{updatedLabel}</span>}
            <button
              type="button"
              onClick={ips.reload}
              disabled={ips.refreshing}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-white/70 transition hover:border-cyan-electric/30 hover:text-cyan-electric disabled:opacity-50"
            >
              <RefreshCw size={11} className={cn(ips.refreshing && "animate-spin")} /> {copy.refresh}
            </button>
          </div>
        </div>

        {ips.error && !ips.data ? (
          <p className="mt-3 text-xs text-amber-200">{copy.loadErrorDesc}</p>
        ) : ips.loading && !ips.data ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="h-7 w-28 animate-pulse rounded-full bg-white/10" />
            ))}
          </div>
        ) : zones.length === 0 ? (
          <p className="mt-3 text-xs text-white/50">{copy.none}</p>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {zones.map((z) => (
              <span
                key={z.zone.id}
                title={z.factors.map((f) => describeFactor(f, locale)).join(" · ")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                  LEVEL_BADGE[z.level]
                )}
                data-testid={`ips-chip-${z.zone.id}`}
              >
                <span className="font-mono text-[11px] tracking-tight">{IPS_LEVELS[z.level].stars}</span>
                {z.zone.shortName[locale]}
                {z.incomplete && <AlertTriangle size={11} className="text-amber-300" aria-label={copy.incomplete} />}
              </span>
            ))}
            <Link
              href="/seguridad#ips"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-electric hover:text-cyan-glow"
            >
              {copy.compactDetail} <ArrowUpRight size={12} />
            </Link>
          </div>
        )}
        {ips.error && ips.data && <p className="mt-2 text-[11px] text-amber-200/90">{copy.stale}</p>}
      </section>
    );
  }

  return (
    <section
      id="ips"
      className={cn("scroll-mt-24 rounded-2xl border border-white/10 bg-ocean-800/40 p-5 sm:p-6", className)}
      aria-labelledby={headingId ?? "ips-heading"}
      data-testid="ips-board"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-3xl">
          <p className="mb-1 text-[11px] uppercase tracking-[0.2em] text-cyan-electric">IPS · v3.0</p>
          <h2 id={headingId ?? "ips-heading"} className="flex items-center gap-2 text-lg font-semibold text-white">
            <CloudSun size={18} className="text-cyan-electric" /> {copy.title}
          </h2>
          <p className="mt-1 text-sm text-white/55">{copy.subtitle}</p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
          <button
            type="button"
            onClick={ips.reload}
            disabled={ips.refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/75 transition hover:border-cyan-electric/30 hover:text-cyan-electric disabled:opacity-50"
          >
            <RefreshCw size={12} className={cn(ips.refreshing && "animate-spin")} />
            {ips.refreshing ? copy.refreshing : copy.refresh}
          </button>
          {updatedLabel && (
            <span className="text-[11px] text-white/55" data-testid="ips-updated">
              {updatedLabel}
            </span>
          )}
        </div>
      </div>

      {ips.error && ips.data && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-100">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-300" />
          <span>
            <strong>{copy.expired}:</strong> {copy.stale}
          </span>
        </div>
      )}

      {ips.loading && !ips.data && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl border border-white/5 bg-white/[0.03]" />
          ))}
        </div>
      )}

      {!ips.loading && !ips.data && (
        <div className="mt-5 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm text-amber-100">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-300" />
            <div>
              <p className="font-semibold text-white">{copy.loadErrorTitle}</p>
              <p className="mt-1 text-amber-100/85">{copy.loadErrorDesc}</p>
              <button
                type="button"
                onClick={ips.reload}
                className="mt-3 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-400/20"
              >
                {copy.retry}
              </button>
            </div>
          </div>
        </div>
      )}

      {ips.data && zones.length === 0 && <p className="mt-5 text-sm text-white/50">{copy.none}</p>}

      {zones.length > 0 && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {zones.map((z) => {
            const obs = z.observation;
            const open = openZone === z.zone.id;
            return (
              <article
                key={z.zone.id}
                className={cn("rounded-xl border p-4", LEVEL_STYLE[z.level])}
                data-testid={`ips-zone-${z.zone.id}`}
                data-level={z.level}
                data-incomplete={z.incomplete ? "true" : "false"}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-white" title={z.zone.name[locale]}>
                      {z.zone.shortName[locale]}
                    </h3>
                    <p className="text-[11px] text-white/50">
                      {ZONE_KIND_LABEL[z.zone.kind][locale]}
                      {z.zone.hazards.length > 0 ? ` · ${z.zone.hazards.join(" / ")}` : ""}
                    </p>
                  </div>
                  <span
                    className={cn("inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1", LEVEL_BADGE[z.level])}
                    aria-label={`${IPS_LEVELS[z.level].name[locale]}: ${IPS_LEVELS[z.level].stars}`}
                  >
                    <span className="font-mono text-sm font-bold leading-none tracking-tighter">{IPS_LEVELS[z.level].stars}</span>
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className={cn("text-xs font-semibold", LEVEL_TEXT[z.level])}>{IPS_LEVELS[z.level].name[locale]}</span>
                  <span className="text-[11px] text-white/55">· {IPS_LEVELS[z.level].short[locale]}</span>
                  {z.incomplete && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-200">
                      <AlertTriangle size={10} /> {copy.incomplete}
                    </span>
                  )}
                  {z.override && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/40 bg-violet-400/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-200">
                      {copy.overrideBy}
                    </span>
                  )}
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-white/70">
                  <div>
                    <dt className="sr-only">Wind</dt>
                    <dd className="flex items-center gap-1.5">
                      <Wind size={12} className="shrink-0 text-cyan-electric/75" />
                      {num(obs.windKn)} kn{obs.gustKn != null ? ` · ${num(obs.gustKn)} rachas` : ""}
                    </dd>
                  </div>
                  {z.zone.marine && (
                    <div>
                      <dt className="sr-only">Waves</dt>
                      <dd className="flex items-center gap-1.5">
                        <Waves size={12} className="shrink-0 text-cyan-electric/75" />
                        {num(obs.waveM, 1)} m{obs.wavePeriodS != null ? ` · ${num(obs.wavePeriodS, 0)} s` : ""}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="sr-only">Visibility</dt>
                    <dd className="flex items-center gap-1.5">
                      <Eye size={12} className="shrink-0 text-cyan-electric/75" />
                      {obs.visibilityM != null ? `${(obs.visibilityM / 1000).toFixed(1)} km` : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="sr-only">Temperature</dt>
                    <dd className="flex items-center gap-1.5">
                      <Thermometer size={12} className="shrink-0 text-cyan-electric/75" />
                      {num(obs.airTempC)}°C
                      {obs.waterTempC != null ? ` · auga ${num(obs.waterTempC)}°C` : ""}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="sr-only">Weather</dt>
                    <dd className="flex items-center gap-1.5 text-white/55">
                      <Droplets size={12} className="shrink-0 text-cyan-electric/60" />
                      {weatherCodeLabel(obs.weatherCode, locale)}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setOpenZone(open ? null : z.zone.id)}
                  aria-expanded={open}
                  className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-cyan-electric transition hover:text-cyan-glow"
                >
                  {copy.why}
                  <ChevronDown size={12} className={cn("transition", open && "rotate-180")} />
                </button>

                {open && (
                  <div className="mt-2 rounded-lg border border-white/10 bg-ocean-950/50 p-2.5 text-[11px] text-white/70">
                    <ul className="space-y-1">
                      {z.factors.map((f, i) => (
                        <li key={`${f.code}-${i}`} className="flex items-start gap-1.5">
                          <span className={cn("mt-0.5 font-mono text-[10px]", LEVEL_TEXT[f.level])}>
                            {IPS_LEVELS[f.level].stars}
                          </span>
                          <span>
                            {describeFactor(f, locale)}
                            {f.code === "override" && z.override ? `: ${z.override.reason}` : ""}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 border-t border-white/5 pt-1.5 text-[10px] text-white/55">
                      {copy.updated} {formatIpsTime(obs.observedAt ?? z.calculatedAt, locale)}
                      {obs.source ? ` · ${obs.source}` : ""}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-1 border-t border-white/5 pt-3 text-[11px] text-white/55">
        <p>{IPS_LEGEND[locale]}</p>
        <div data-testid="official-alerts">
          <p className="flex flex-wrap items-center gap-1.5">
            <AlertTriangle size={11} className="text-amber-300/80" />
            <span className="text-white/60">{copy.officialTitle}</span>
            {notes?.officialAlertsIntegrated && notes.officialAlertsSource && (
              <span className="text-white/55">· {notes.officialAlertsSource}</span>
            )}
          </p>
          {notes?.officialAlertsIntegrated ? (
            notes.officialAlerts && notes.officialAlerts.length > 0 ? (
              <ul className="mt-1 space-y-1">
                {notes.officialAlerts.map((a, i) => (
                  <li key={`${a.area}-${i}`} className="flex flex-wrap items-center gap-1.5">
                    <span className={cn("rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase", SEVERITY_CHIP[a.severity])}>
                      {a.severity}
                    </span>
                    <span className="text-white/70">{officialEventLabel(a.event, locale)}</span>
                    <span className="text-white/55">
                      · {a.area}
                      {a.expires ? ` · ${copy.officialUntil} ${formatIpsTime(a.expires, locale)}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-emerald-300/70">{copy.officialNone}</p>
            )
          ) : (
            <p className="mt-1">{copy.officialPending}</p>
          )}
        </div>
      </div>
    </section>
  );
}

export function IpsBoard(props: Omit<ViewProps, "ips">) {
  const ips = useIps();
  return <IpsBoardView {...props} ips={ips} />;
}
