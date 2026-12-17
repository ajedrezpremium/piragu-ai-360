"use client";

import { useState } from "react";
import { Activity, Upload, Video, FileUp, Gauge, HeartPulse, Ruler, ArrowLeftRight, Sparkles, Loader2, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { sesionesRendimiento, type MetricaPalada } from "@/lib/data/mock";
import { useSettings } from "@/components/SettingsProvider";

const COPY = {
  gl: { kicker:"Módulo 1 · Desafío BFSport", title:"Análise técnica do rendemento", desc:"Sube vídeo ou GPX, compara métricas de palada e recibe feedback técnico accionable do adestrador IA.", upload:"Subida de vídeo / GPX", uploadDesc:"Demo: a subida simula a inxesta. En produción almacénase en Supabase Storage.", upVideo:"Subir vídeo de sesión", upGpx:"Subir arquivo GPX / TCX", metrics:"Métricas de palada", metricsDesc:"Sesión seleccionada · datos demo realistas", feedback:"Feedback do Adestrador IA", feedbackDesc:"Análise xerada a partir das métricas da sesión.", gen:"Xerar feedback IA", analyzing:"Analizando sesión...", appear:"O feedback aparecerá aquí." },
  es: { kicker:"Módulo 1 · Desafío BFSport", title:"Análisis técnico del rendimiento", desc:"Sube vídeo o GPX, compara métricas de palada y recibe feedback técnico accionable del entrenador IA.", upload:"Subida de vídeo / GPX", uploadDesc:"Demo: la subida simula la ingesta. En producción se almacena en Supabase Storage.", upVideo:"Subir vídeo de sesión", upGpx:"Subir archivo GPX / TCX", metrics:"Métricas de palada", metricsDesc:"Sesión seleccionada · datos demo realistas", feedback:"Feedback del Entrenador IA", feedbackDesc:"Análisis generado a partir de las métricas de la sesión.", gen:"Generar feedback IA", analyzing:"Analizando sesión...", appear:"El feedback aparecerá aquí." },
  en: { kicker:"Module 1 · BFSport Challenge", title:"Performance technical analysis", desc:"Upload video or GPX, compare stroke metrics and get actionable AI coach feedback.", upload:"Video / GPX upload", uploadDesc:"Demo: upload simulates ingestion. In production it is stored in Supabase Storage.", upVideo:"Upload session video", upGpx:"Upload GPX / TCX file", metrics:"Stroke metrics", metricsDesc:"Selected session · realistic demo data", feedback:"AI Coach feedback", feedbackDesc:"Analysis generated from session metrics.", gen:"Generate AI feedback", analyzing:"Analyzing session...", appear:"Feedback will appear here." },
} as const;

function scoreLabel(v: number, good: number, warn: number) {
  if (v >= good) return { label: "Óptimo", cls: "text-emerald-300" };
  if (v >= warn) return { label: "Mejorable", cls: "text-amber-300" };
  return { label: "A trabajar", cls: "text-orange-300" };
}

export default function RendimientoPage() {
  const { settings } = useSettings();
  const copy = COPY[settings.locale];
  const [selected, setSelected] = useState<MetricaPalada>(sesionesRendimiento[0]);
  const [feedback, setFeedback] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const sym = scoreLabel(selected.simetria, 95, 90);

  async function generateFeedback() {
    setLoading(true);
    setFeedback("");
    const prompt = `Analiza esta sesión de piragüismo y dame feedback técnico accionable:
Deportista: ${selected.deportista} (${selected.embarcacion})
Fecha: ${selected.fecha}
Cadencia: ${selected.cadenciaSPM} SPM
Longitud de palada: ${selected.longitudPaladaM} m
Simetría izq/der: ${selected.simetria}%
Velocidad media: ${selected.velocidadMedia} km/h
FC media: ${selected.fcMedia} bpm (máx ${selected.fcMax})
Distancia: ${selected.distanciaKm} km en ${selected.duracionMin} min.
Dame 3 puntos fuertes, 2 mejoras prioritarias y 2 drills concretos.`;
    try {
      const res = await fetch("/api/piragu-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt, agentId: "biomec_agent" }),
      });
      const data = await res.json();
      setFeedback(data.reply || "No se pudo generar feedback.");
    } catch {
      setFeedback("No se pudo conectar con PIRAGU AI. Feedback demo: mantén la cadencia estable en 76-80 SPM, trabaja simetría con drill de pala ciega 3x2min por lado y prioriza longitud de palada sobre frecuencia en series aeróbicas.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{copy.kicker}</p>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-electric/10 text-cyan-electric ring-1 ring-cyan-electric/20">
            <Activity size={20} />
          </span>
          {copy.title}
        </h1>
        <p className="mt-2 text-white/60 max-w-2xl">
          {copy.desc}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-6">
          {/* Upload area */}
          <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5">
            <h2 className="font-semibold text-white mb-1 flex items-center gap-2"><Upload size={18} className="text-cyan-electric" /> {copy.upload}</h2>
            <p className="text-xs text-white/45 mb-4">{copy.uploadDesc}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/[0.02] px-4 py-8 text-center hover:border-cyan-electric/40 hover:bg-cyan-electric/5 transition">
                <Video size={28} className="text-cyan-electric/70" />
                <span className="text-sm text-white/80">{copy.upVideo}</span>
                <span className="text-[11px] text-white/40">MP4, MOV · máx 500MB</span>
                <input type="file" accept="video/*" className="hidden" onChange={(e) => setFileName(e.target.files?.[0]?.name || null)} />
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/[0.02] px-4 py-8 text-center hover:border-cyan-electric/40 hover:bg-cyan-electric/5 transition">
                <FileUp size={28} className="text-cyan-electric/70" />
                <span className="text-sm text-white/80">{copy.upGpx}</span>
                <span className="text-[11px] text-white/40">GPX, TCX, FIT</span>
                <input type="file" accept=".gpx,.tcx,.fit,.csv" className="hidden" onChange={(e) => setFileName(e.target.files?.[0]?.name || null)} />
              </label>
            </div>
            {fileName && (
              <p className="mt-3 text-sm text-emerald-300">✓ Archivo cargado (demo): {fileName}</p>
            )}
          </div>

          {/* Metrics */}
          <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-semibold text-white flex items-center gap-2"><Gauge size={18} className="text-cyan-electric" /> {copy.metrics}</h2>
                <p className="text-xs text-white/45 mt-0.5">{copy.metricsDesc}</p>
              </div>
              <select
                value={selected.deportista + selected.fecha}
                onChange={(e) => {
                  const s = sesionesRendimiento.find((x) => x.deportista + x.fecha === e.target.value);
                  if (s) { setSelected(s); setFeedback(""); }
                }}
                className="rounded-lg border border-white/10 bg-ocean-900 px-3 py-2 text-sm text-white outline-none focus:border-cyan-electric/50"
              >
                {sesionesRendimiento.map((s) => (
                  <option key={s.deportista + s.fecha} value={s.deportista + s.fecha}>
                    {s.deportista} · {s.fecha} ({s.embarcacion})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <MetricCard icon={<TrendingUp size={16} />} label="Cadencia" value={`${selected.cadenciaSPM}`} unit="SPM" hint="Ritmo de palada" tone="cyan" />
              <MetricCard icon={<Ruler size={16} />} label="Longitud de palada" value={`${selected.longitudPaladaM}`} unit="m" hint="Distancia por ciclo" tone="cyan" />
              <MetricCard icon={<ArrowLeftRight size={16} />} label="Simetría izq/der" value={`${selected.simetria}`} unit="%" hint={sym.label} tone={selected.simetria >= 95 ? "green" : selected.simetria >= 90 ? "amber" : "orange"} />
              <MetricCard icon={<Gauge size={16} />} label="Velocidad media" value={`${selected.velocidadMedia}`} unit="km/h" hint={`${selected.distanciaKm} km en ${selected.duracionMin} min`} tone="cyan" />
              <MetricCard icon={<HeartPulse size={16} />} label="FC media" value={`${selected.fcMedia}`} unit="bpm" hint={`Máx ${selected.fcMax} bpm`} tone="rose" />
              <MetricCard icon={<Activity size={16} />} label="Distancia sesión" value={`${selected.distanciaKm}`} unit="km" hint={`${selected.duracionMin} minutos`} tone="blue" />
            </div>

            <div className="mt-5 rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <p className="text-xs text-white/50 mb-3">Comparativa rápida (sesiones recientes)</p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="text-white/40">
                    <tr>
                      <th className="text-left py-1.5 pr-3 font-medium">Deportista</th>
                      <th className="text-left py-1.5 pr-3 font-medium">SPM</th>
                      <th className="text-left py-1.5 pr-3 font-medium">Long.</th>
                      <th className="text-left py-1.5 pr-3 font-medium">Sim.</th>
                      <th className="text-left py-1.5 pr-3 font-medium">Vel.</th>
                      <th className="text-left py-1.5 font-medium">FC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sesionesRendimiento.map((s) => (
                      <tr key={s.deportista + s.fecha} className={cn("border-t border-white/5", s === selected && "text-cyan-electric") }>
                        <td className="py-2 pr-3 text-white/80">{s.deportista}</td>
                        <td className="py-2 pr-3">{s.cadenciaSPM}</td>
                        <td className="py-2 pr-3">{s.longitudPaladaM} m</td>
                        <td className="py-2 pr-3">{s.simetria}%</td>
                        <td className="py-2 pr-3">{s.velocidadMedia} km/h</td>
                        <td className="py-2">{s.fcMedia}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* AI Feedback */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-cyan-electric/20 bg-ocean-800/40 p-5">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={18} className="text-cyan-electric" />
              <h2 className="font-semibold text-white">{copy.feedback}</h2>
            </div>
            <p className="text-xs text-white/50 mb-4">
              {copy.feedbackDesc}
            </p>
            <button
              onClick={generateFeedback}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition disabled:opacity-60"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {loading ? "{copy.analyzing}" : "{copy.gen}"}
            </button>

            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 min-h-[220px] text-sm text-white/80 whitespace-pre-wrap leading-relaxed">
              {feedback || (
                <div className="text-white/45">
                  <p className="font-medium text-white/70 mb-2">{copy.appear}</p>
                  <p>Consejo demo rápido para <span className="text-white/70">{selected.deportista}</span>:</p>
                  <ul className="list-disc pl-5 mt-2 space-y-1">
                    <li>Simetría {selected.simetria}%: {selected.simetria >= 95 ? "muy sólida, mantenla." : "trabaja drill de pala unilateral 3x2' por lado."}</li>
                    <li>Cadencia {selected.cadenciaSPM} SPM: {selected.cadenciaSPM > 82 ? "alta; busca más longitud por palada en aeróbico." : "eficiente; puedes subir 2-3 SPM en series de ritmo."}</li>
                    <li>FC media {selected.fcMedia} bpm: controla la zona aeróbica para acumular volumen sin fatiga excesiva.</li>
                  </ul>
                </div>
              )}
            </div>
            <p className="mt-3 text-[10px] text-white/35">
              Modo live usa el motor LLM con fallback (Groq/Gemini/OpenRouter/Grok). Sin clave, responde en modo demo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, unit, hint, tone }: { icon: React.ReactNode; label: string; value: string; unit: string; hint: string; tone: "cyan"|"green"|"amber"|"orange"|"rose"|"blue" }) {
  const tones = {
    cyan: "text-cyan-electric bg-cyan-electric/10",
    green: "text-emerald-300 bg-emerald-400/10",
    amber: "text-amber-300 bg-amber-400/10",
    orange: "text-orange-300 bg-rescue/10",
    rose: "text-rose-300 bg-rose-400/10",
    blue: "text-blue-300 bg-blue-400/10",
  };
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-white/55">{label}</span>
        <span className={cn("inline-flex h-7 w-7 items-center justify-center rounded-md", tones[tone])}>{icon}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-white">{value}</span>
        <span className="text-sm text-white/45">{unit}</span>
      </div>
      <p className="mt-1 text-[11px] text-white/40">{hint}</p>
    </div>
  );
}
