"use client";

import { useMemo, useState } from "react";
import { Compass, MapPin, Clock, Route, Waves, Anchor, Search, X, CheckCircle2, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { rutasTuristicas, type RutaTuristica } from "@/lib/data/mock";
import { useSettings } from "@/components/SettingsProvider";

const COPY = {
  gl: { kicker:"Módulo 5 · Desafío BFSport", title:"Acceso á práctica e turismo náutico", desc:"Descubre Galicia desde a auga. Rutas seguras por rías, ríos e costa, con reserva directa en clubs locais certificados.", search:"Buscar ruta, zona ou club...", all:"Todas", allDiff:"Todas as dificultades", easy:"Iniciación", medium:"Intermedio", hard:"Avanzado", reserve:"Reservar", book:"Confirmar solicitude de reserva", name:"Nome completo", people:"Persoas", date:"Data preferida", phone:"Teléfono de contacto" },
  es: { kicker:"Módulo 5 · Desafío BFSport", title:"Acceso a la práctica y turismo náutico", desc:"Descubre Galicia desde el agua. Rutas seguras por rías, ríos y costa, con reserva directa en clubes locales certificados.", search:"Buscar ruta, zona o club...", all:"Todas", allDiff:"Todas las dificultades", easy:"Iniciación", medium:"Intermedio", hard:"Avanzado", reserve:"Reservar", book:"Confirmar solicitud de reserva", name:"Nombre completo", people:"Personas", date:"Fecha preferida", phone:"Teléfono de contacto" },
  en: { kicker:"Module 5 · BFSport Challenge", title:"Access to practice and nautical tourism", desc:"Discover Galicia from the water. Safe routes across rias, rivers and coast, with direct booking at local certified clubs.", search:"Search route, area or club...", all:"All", allDiff:"All difficulties", easy:"Beginner", medium:"Intermediate", hard:"Advanced", reserve:"Book", book:"Confirm booking request", name:"Full name", people:"People", date:"Preferred date", phone:"Contact phone" },
} as const;

const ZONAS = ["Todas", "Rías Baixas", "Ribeira Sacra", "Costa da Morte", "Miño"] as const;
type Zona = (typeof ZONAS)[number];

const dificultadStyle: Record<RutaTuristica["dificultad"], string> = {
  "Iniciación": "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
  "Intermedio": "bg-amber-400/10 text-amber-300 border-amber-400/20",
  "Avanzado": "bg-rescue/10 text-orange-300 border-rescue/30",
};

export default function TurismoPage() {
  const { settings } = useSettings();
  const copy = COPY[settings.locale];
  const [zona, setZona] = useState<Zona>("Todas");
  const [dificultad, setDificultad] = useState<"Todas" | RutaTuristica["dificultad"]>("Todas");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<RutaTuristica | null>(null);
  const [reserved, setReserved] = useState<RutaTuristica | null>(null);
  const [form, setForm] = useState({ nombre: "", personas: "2", fecha: "", telefono: "" });

  const filtered = useMemo(() => {
    return rutasTuristicas.filter((r) => {
      const matchZona = zona === "Todas" || r.zona === zona;
      const matchDif = dificultad === "Todas" || r.dificultad === dificultad;
      const matchQ = (r.nombre + " " + r.zona + " " + r.descripcion + " " + r.club).toLowerCase().includes(query.toLowerCase());
      return matchZona && matchDif && matchQ;
    });
  }, [zona, dificultad, query]);

  function submitReservation(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setReserved(selected);
    setSelected(null);
    setForm({ nombre: "", personas: "2", fecha: "", telefono: "" });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{copy.kicker}</p>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-400/10 text-rose-300 ring-1 ring-rose-400/20">
            <Compass size={20} />
          </span>
          {copy.title}
        </h1>
        <p className="mt-2 text-white/60 max-w-2xl">
          {copy.desc}
        </p>
      </div>

      {reserved && (
        <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
          <div className="flex items-start gap-2">
            <CheckCircle2 size={16} className="mt-0.5 text-emerald-300 shrink-0" />
            <p><span className="font-semibold">Reserva registrada (demo):</span> {reserved.nombre} con {reserved.club}. Te contactarán para confirmar disponibilidad y pago.</p>
          </div>
          <button onClick={() => setReserved(null)} className="text-emerald-200/60 hover:text-emerald-100"><X size={16} /></button>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={copy.search} className="w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-electric/50" />
          </div>
          <div className="flex flex-wrap gap-2">
            {ZONAS.map((z) => (
              <button key={z} onClick={() => setZona(z)} className={cn("rounded-full px-3 py-2 text-xs font-medium border transition", zona === z ? "bg-cyan-electric/15 text-cyan-electric border-cyan-electric/30" : "bg-white/5 text-white/65 border-white/10 hover:border-white/25")}>
                {z}
              </button>
            ))}
          </div>
          <select value={dificultad} onChange={(e) => setDificultad(e.target.value as "Todas" | RutaTuristica["dificultad"])} className="rounded-lg border border-white/10 bg-ocean-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-electric/50">
            <option value="Todas">{copy.allDiff}</option>
            <option value="Iniciación">{copy.easy}</option>
            <option value="Intermedio">{copy.medium}</option>
            <option value="Avanzado">{copy.hard}</option>
          </select>
        </div>
      </div>

      {/* Route cards */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((r) => (
          <div key={r.id} className="group rounded-2xl border border-white/10 bg-ocean-800/40 overflow-hidden hover:border-cyan-electric/30 transition flex flex-col">
            <div className="relative h-40 bg-gradient-to-br from-ocean-700 via-ocean-800 to-ocean-900 overflow-hidden">
              <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(ellipse 70% 60% at 60% 30%, rgba(0,212,255,0.35), transparent 60%), radial-gradient(ellipse 50% 50% at 20% 80%, rgba(0,120,180,0.25), transparent 60%)" }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <Waves size={64} className="text-cyan-electric/15" />
              </div>
              <div className="absolute top-3 left-3 flex gap-2">
                <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-[10px] font-medium", dificultadStyle[r.dificultad])}>
                  {r.dificultad}
                </span>
                {r.destacada && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-electric/20 bg-cyan-electric/10 px-2.5 py-1 text-[10px] font-medium text-cyan-electric">
                    <Star size={10} /> Destacada
                  </span>
                )}
              </div>
              <div className="absolute bottom-3 left-3 flex items-center gap-1 text-xs text-white/80">
                <MapPin size={12} className="text-cyan-electric" />
                {r.zona}
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-lg font-semibold text-white leading-snug">{r.nombre}</h3>
              <p className="mt-2 text-sm text-white/60 leading-relaxed flex-1">{r.descripcion}</p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-white/70">
                <span className="inline-flex items-center gap-1.5"><Clock size={13} className="text-cyan-electric/70" /> {r.duracion}</span>
                <span className="inline-flex items-center gap-1.5"><Route size={13} className="text-cyan-electric/70" /> {r.distanciaKm} km</span>
                <span className="inline-flex items-center gap-1.5 col-span-2"><Waves size={13} className="text-cyan-electric/70" /> Marea: {r.mareaOptima}</span>
                <span className="inline-flex items-center gap-1.5 col-span-2"><Anchor size={13} className="text-cyan-electric/70" /> {r.club}</span>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xl font-bold text-white">{r.precio}€</span>
                  <span className="text-xs text-white/45 ml-1">/ persona</span>
                </div>
                <button
                  onClick={() => setSelected(r)}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-4 py-2 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition"
                >
                  Reservar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-10 text-center text-white/50">
          No hay rutas que coincidan con tu búsqueda. Prueba con otra zona o dificultad.
        </div>
      )}

      {/* Reservation modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-ocean-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
              <div>
                <p className="text-xs text-cyan-electric uppercase tracking-wider">Reserva directa</p>
                <h3 className="text-lg font-semibold text-white mt-1">{selected.nombre}</h3>
                <p className="text-sm text-white/50">{selected.club} · {selected.zona}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white"><X size={18} /></button>
            </div>
            <form onSubmit={submitReservation} className="p-5 space-y-3">
              <label className="block text-sm">
                <span className="text-white/70">{copy.name}</span>
                <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50" required />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm">
                  <span className="text-white/70">{copy.people}</span>
                  <input type="number" min={1} max={20} value={form.personas} onChange={(e) => setForm({ ...form, personas: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50" />
                </label>
                <label className="block text-sm">
                  <span className="text-white/70">{copy.date}</span>
                  <input type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50" required />
                </label>
              </div>
              <label className="block text-sm">
                <span className="text-white/70">{copy.phone}</span>
                <input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50" placeholder="+34 ..." required />
              </label>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs text-white/60">
                <p><span className="text-white/80">Resumen:</span> {selected.dificultad} · {selected.duracion} · {selected.distanciaKm} km · {selected.precio}€/persona</p>
                <p className="mt-1">Marea óptima: {selected.mareaOptima}</p>
              </div>
              <button type="submit" className="w-full rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition">
                {copy.book}
              </button>
              <p className="text-[10px] text-white/35 text-center">Demo: la reserva se registra localmente. En producción se guarda en Supabase y notifica al club.</p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
