"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Shield,
  AlertTriangle,
  Wind,
  Thermometer,
  MapPin,
  Clock,
  LogIn,
  LogOut,
  Siren,
  Phone,
  Radio,
  CheckCircle2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { embarcacionesEnAgua as initialEmbarcaciones, riosEstado, type EmbarcacionAgua } from "@/lib/data/mock";
import { useSettings } from "@/components/SettingsProvider";

const COPY = {
  gl: { kicker:"Módulo 3 · Desafío BFSport", title:"Seguridade e control na auga", desc:"Control de saídas en tempo real, alertas meteorolóxicas e protocolo de emerxencia. A seguridade é a prioridade absoluta.", checkin:"Check-in / Check-out", sos:"Protocolo SOS", registerCheckin:"Rexistrar check-in", confirmCheckin:"Confirmar check-in", boatsInWater:"Embarcacións na auga", delays:"Atrasos detectados", weatherAlerts:"Alertas meteorolóxicas", activateSos:"Activar simulación SOS", deactivate:"Desactivar simulación", athlete:"Deportista / tripulación", boat:"Embarcación (ID/nome)", type:"Tipo", zone:"Zona", eta:"Hora de regreso estimada", fullName:"Nome completo", live:"EN VIVO", liveLog:"Rexistro en vivo de saídas activas", athleteCol:"Deportista", boatCol:"Embarcación", departure:"Saída", returnEta:"Regreso est.", status:"Estado", action:"Acción", closed:"Pechado", simCoords:"Coordenadas simuladas:" },
  es: { kicker:"Módulo 3 · Desafío BFSport", title:"Seguridad y control en el agua", desc:"Control de salidas en tiempo real, alertas meteorológicas y protocolo de emergencia. La seguridad es la prioridad absoluta.", checkin:"Check-in / Check-out", sos:"Protocolo SOS", registerCheckin:"Registrar check-in", confirmCheckin:"Confirmar check-in", boatsInWater:"Embarcaciones en agua", delays:"Retrasos detectados", weatherAlerts:"Alertas meteorológicas", activateSos:"Activar simulación SOS", deactivate:"Desactivar simulación", athlete:"Deportista / tripulación", boat:"Embarcación (ID/nombre)", type:"Tipo", zone:"Zona", eta:"Hora de regreso estimada", fullName:"Nombre completo", live:"EN VIVO", liveLog:"Registro en vivo de salidas activas", athleteCol:"Deportista", boatCol:"Embarcación", departure:"Salida", returnEta:"Regreso est.", status:"Estado", action:"Acción", closed:"Cerrado", simCoords:"Coordenadas simuladas:" },
  en: { kicker:"Module 3 · BFSport Challenge", title:"Water safety and control", desc:"Real-time outing control, weather alerts and emergency protocol. Safety is the absolute priority.", checkin:"Check-in / Check-out", sos:"SOS protocol", registerCheckin:"Register check-in", confirmCheckin:"Confirm check-in", boatsInWater:"Boats on water", delays:"Delays detected", weatherAlerts:"Weather alerts", activateSos:"Activate SOS simulation", deactivate:"Deactivate simulation", athlete:"Athlete / crew", boat:"Boat (ID/name)", type:"Type", zone:"Zone", eta:"Estimated return time", fullName:"Full name", live:"LIVE", liveLog:"Live log of active outings", athleteCol:"Athlete", boatCol:"Boat", departure:"Departure", returnEta:"Est. return", status:"Status", action:"Action", closed:"Closed", simCoords:"Simulated coordinates:" },
} as const;

type CheckForm = {
  deportista: string;
  embarcacion: string;
  tipo: EmbarcacionAgua["tipo"];
  zona: string;
  regresoEstimado: string;
};

const emptyForm: CheckForm = {
  deportista: "",
  embarcacion: "",
  tipo: "K1",
  zona: "Ría de Arousa",
  regresoEstimado: "",
};

export default function SeguridadPage() {
  const { settings } = useSettings();
  const copy = COPY[settings.locale];
  const [rows, setRows] = useState<EmbarcacionAgua[]>(initialEmbarcaciones);
  const [showCheckin, setShowCheckin] = useState(false);
  const [form, setForm] = useState<CheckForm>(emptyForm);
  const [sosActive, setSosActive] = useState(false);
  const [sosCoords] = useState({ lat: 42.5604, lon: -8.8637 }); // Ría de Arousa (simulado)
  const [notice, setNotice] = useState<string | null>(null);

  const enAgua = rows.filter((r) => r.estado === "en agua" || r.estado === "retraso").length;
  const retrasos = rows.filter((r) => r.estado === "retraso").length;

  function handleCheckIn(e: React.FormEvent) {
    e.preventDefault();
    if (!form.deportista || !form.embarcacion || !form.regresoEstimado) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const newRow: EmbarcacionAgua = {
      id: `SA-${String(rows.length + 1).padStart(3, "0")}`,
      deportista: form.deportista,
      club: "Club local (demo)",
      embarcacion: form.embarcacion,
      tipo: form.tipo,
      salida: `${hh}:${mm}`,
      regresoEstimado: form.regresoEstimado,
      zona: form.zona,
      estado: "en agua",
    };
    setRows((prev) => [newRow, ...prev]);
    setForm(emptyForm);
    setShowCheckin(false);
    setNotice(`Check-in registrado: ${newRow.deportista} (${newRow.embarcacion}) en ${newRow.zona}.`);
  }

  function handleCheckout(id: string) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, estado: "regresado" } : r)));
    const row = rows.find((r) => r.id === id);
    if (row) setNotice(`Check-out registrado: ${row.deportista} ha regresado a tierra.`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{copy.kicker}</p>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
              <Shield size={20} />
            </span>
            {copy.title}
          </h1>
          <p className="mt-2 text-white/60 max-w-2xl">
            {copy.desc}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/balizas"
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/20"
          >
            <MapPin size={16} />
            {settings.locale === "gl" ? "Balizas GPS e zonas perigosas" : settings.locale === "en" ? "GPS beacons & hazard zones" : "Balizas GPS y zonas peligrosas"}
          </Link>
          <button
            onClick={() => setShowCheckin((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition"
          >
            <LogIn size={16} />
            Check-in / Check-out
          </button>
          <button
            onClick={() => setSosActive(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-rescue/90 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rescue transition shadow-[0_0_20px_rgba(255,107,0,0.25)]"
          >
            <Siren size={16} />
            Protocolo SOS
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
          <div className="flex items-start gap-2">
            <CheckCircle2 size={16} className="mt-0.5 text-emerald-300 shrink-0" />
            <p>{notice}</p>
          </div>
          <button onClick={() => setNotice(null)} className="text-emerald-200/60 hover:text-emerald-100"><X size={16} /></button>
        </div>
      )}

      {/* KPI strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-xs text-white/50">{copy.boatsInWater}</p>
          <p className="mt-1 text-2xl font-bold text-white">{enAgua}</p>
          <p className="text-[11px] text-white/40 mt-1">Control activo en tiempo real</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-xs text-white/50">{copy.delays}</p>
          <p className={cn("mt-1 text-2xl font-bold", retrasos > 0 ? "text-orange-300" : "text-emerald-300")}>{retrasos}</p>
          <p className="text-[11px] text-white/40 mt-1">{retrasos > 0 ? "Requiere seguimiento" : "Sin incidencias"}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-xs text-white/50">{copy.weatherAlerts}</p>
          <p className="mt-1 text-2xl font-bold text-amber-300">{riosEstado.filter(r => r.estado !== "óptimo").length}</p>
          <p className="text-[11px] text-white/40 mt-1">Zonas en precaución/alerta</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-xs text-white/50">{copy.sos}</p>
          <p className={cn("mt-1 text-2xl font-bold", sosActive ? "text-rescue" : "text-emerald-300")}>{sosActive ? "ACTIVO" : "Listo"}</p>
          <p className="text-[11px] text-white/40 mt-1">112 · Salvamento 900 202 202</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Table */}
        <div className="xl:col-span-2 space-y-6">
          {/* Check-in form */}
          {showCheckin && (
            <div className="rounded-2xl border border-cyan-electric/20 bg-ocean-800/60 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-white flex items-center gap-2"><LogIn size={18} className="text-cyan-electric" /> Registrar check-in</h2>
                <button onClick={() => setShowCheckin(false)} className="text-white/40 hover:text-white"><X size={18} /></button>
              </div>
              <form onSubmit={handleCheckIn} className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm">
                  <span className="text-white/70">{copy.athlete}</span>
                  <input value={form.deportista} onChange={(e) => setForm({ ...form, deportista: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50" placeholder={copy.fullName} required />
                </label>
                <label className="text-sm">
                  <span className="text-white/70">{copy.boat}</span>
                  <input value={form.embarcacion} onChange={(e) => setForm({ ...form, embarcacion: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50" placeholder="K1-Nelo-07" required />
                </label>
                <label className="text-sm">
                  <span className="text-white/70">{copy.type}</span>
                  <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value as EmbarcacionAgua["tipo"] })} className="mt-1 w-full rounded-lg border border-white/10 bg-ocean-900 px-3 py-2 text-white outline-none focus:border-cyan-electric/50">
                    {["K1","K2","C1","K4","Kayak Mar"].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </label>
                <label className="text-sm">
                  <span className="text-white/70">{copy.zone}</span>
                  <select value={form.zona} onChange={(e) => setForm({ ...form, zona: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-ocean-900 px-3 py-2 text-white outline-none focus:border-cyan-electric/50">
                    {["Ría de Arousa","Ría de Vigo","Ría de Pontevedra","Ribeira Sacra - Miño","Embalse de Verducido","Costa da Morte","Ría de Aldán"].map(z => <option key={z} value={z}>{z}</option>)}
                  </select>
                </label>
                <label className="text-sm">
                  <span className="text-white/70">{copy.eta}</span>
                  <input type="time" value={form.regresoEstimado} onChange={(e) => setForm({ ...form, regresoEstimado: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50" required />
                </label>
                <div className="flex items-end">
                  <button type="submit" className="w-full rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition">
                    Confirmar check-in
                  </button>
                </div>
              </form>
              <p className="mt-3 text-[11px] text-white/40">Demo: el registro se guarda en memoria local. En producción se persiste en Supabase + notificación al responsable de seguridad.</p>
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-ocean-800/40 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div>
                <h2 className="font-semibold text-white flex items-center gap-2"><Radio size={18} className="text-emerald-300" /> Embarcaciones en agua</h2>
                <p className="text-xs text-white/45 mt-0.5">{copy.liveLog}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 text-[10px] text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                EN VIVO
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-white/[0.03] text-white/50 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">ID</th>
                    <th className="text-left px-4 py-3 font-medium">{copy.athleteCol}</th>
                    <th className="text-left px-4 py-3 font-medium">{copy.boatCol}</th>
                    <th className="text-left px-4 py-3 font-medium">{copy.zone}</th>
                    <th className="text-left px-4 py-3 font-medium">{copy.departure}</th>
                    <th className="text-left px-4 py-3 font-medium">{copy.returnEta}</th>
                    <th className="text-left px-4 py-3 font-medium">{copy.status}</th>
                    <th className="text-left px-4 py-3 font-medium">{copy.action}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                      <td className="px-4 py-3 text-white/50 font-mono text-xs">{r.id}</td>
                      <td className="px-4 py-3">
                        <div className="text-white font-medium">{r.deportista}</div>
                        <div className="text-[11px] text-white/40">{r.club}</div>
                      </td>
                      <td className="px-4 py-3 text-white/80">{r.embarcacion} <span className="text-white/40">({r.tipo})</span></td>
                      <td className="px-4 py-3 text-white/70">{r.zona}</td>
                      <td className="px-4 py-3 text-white/70"><span className="inline-flex items-center gap-1"><Clock size={12} className="text-white/40" />{r.salida}</span></td>
                      <td className="px-4 py-3 text-white/70">{r.regresoEstimado}</td>
                      <td className="px-4 py-3"><WaterStatusBadge status={r.estado} /></td>
                      <td className="px-4 py-3">
                        {r.estado !== "regresado" ? (
                          <button
                            onClick={() => handleCheckout(r.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] text-white/80 hover:border-cyan-electric/30 hover:text-cyan-electric transition"
                          >
                            <LogOut size={12} /> Check-out
                          </button>
                        ) : (
                          <span className="text-[11px] text-white/35">{copy.closed}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Weather alerts */}
          <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle size={18} className="text-amber-300" />
              <h2 className="font-semibold text-white">{copy.weatherAlerts}</h2>
            </div>
            <p className="text-xs text-white/45 mb-4">Mock MeteoGalicia · Demo v2.0</p>
            <div className="space-y-3">
              {riosEstado.map((r) => (
                <div key={r.nombre} className={cn(
                  "rounded-xl border p-3",
                  r.estado === "alerta" ? "border-rescue/30 bg-rescue/10" :
                  r.estado === "precaución" ? "border-amber-400/20 bg-amber-400/5" :
                  "border-white/5 bg-white/[0.02]"
                )}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-white">{r.nombre}</p>
                    <span className={cn(
                      "text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full",
                      r.estado === "alerta" ? "bg-rescue/20 text-orange-200" :
                      r.estado === "precaución" ? "bg-amber-400/20 text-amber-200" :
                      "bg-emerald-400/10 text-emerald-300"
                    )}>{r.estado}</span>
                  </div>
                  <p className="text-[11px] text-white/45 mt-0.5 flex items-center gap-1"><MapPin size={10} />{r.zona}</p>
                  <div className="mt-2 flex items-center gap-4 text-xs text-white/70">
                    <span className="inline-flex items-center gap-1"><Wind size={12} className="text-cyan-electric/70" /> {r.viento} km/h</span>
                    <span className="inline-flex items-center gap-1"><Thermometer size={12} className="text-cyan-electric/70" /> {r.tempAgua}°C agua</span>
                    <span className="text-white/40">oleaje {r.oleaje}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SOS panel */}
          <div className={cn(
            "rounded-2xl border p-5",
            sosActive ? "border-rescue/50 bg-rescue/10" : "border-white/10 bg-ocean-800/40"
          )}>
            <div className="flex items-center gap-2 mb-3">
              <Siren size={18} className={sosActive ? "text-rescue" : "text-white/60"} />
              <h2 className="font-semibold text-white">{copy.sos}</h2>
            </div>
            {sosActive ? (
              <div className="space-y-3">
                <div className="rounded-lg bg-rescue/20 border border-rescue/30 p-3 text-sm text-orange-100">
                  <p className="font-semibold text-rescue mb-1">SOS ACTIVADO (simulación demo)</p>
                  <p>{copy.simCoords} <span className="font-mono">{sosCoords.lat.toFixed(4)}°N, {Math.abs(sosCoords.lon).toFixed(4)}°W</span></p>
                  <p className="text-xs text-orange-200/80 mt-1">Zona: Ría de Arousa (referencia demo)</p>
                </div>
                <div className="space-y-2 text-sm">
                  <a href="tel:112" className="flex items-center gap-2 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-white hover:bg-white/10">
                    <Phone size={14} className="text-rescue" /> Llamar 112 (Emergencias)
                  </a>
                  <a href="tel:900202202" className="flex items-center gap-2 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-white hover:bg-white/10">
                    <Phone size={14} className="text-rescue" /> Salvamento Marítimo 900 202 202
                  </a>
                </div>
                <button onClick={() => setSosActive(false)} className="w-full rounded-lg border border-white/20 px-3 py-2 text-sm text-white/80 hover:bg-white/5">
                  Desactivar simulación
                </button>
              </div>
            ) : (
              <div className="text-sm text-white/60 space-y-3">
                <p>En caso de emergencia real, pulsa SOS para ver coordenadas y contactos de rescate. En producción esto enviaría alerta al responsable del club y a Salvamento.</p>
                <ul className="text-xs text-white/45 space-y-1 list-disc pl-4">
                  <li>Mantén la calma y mantente con la embarcación.</li>
                  <li>Activa chaleco y silbato/luz si disponible.</li>
                  <li>Contacta 112 o 900 202 202.</li>
                </ul>
                <button onClick={() => setSosActive(true)} className="w-full rounded-lg bg-rescue/80 px-3 py-2.5 text-sm font-semibold text-white hover:bg-rescue transition">
                  Activar simulación SOS
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function WaterStatusBadge({ status }: { status: EmbarcacionAgua["estado"] }) {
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
