"use client";

import { useMemo, useState } from "react";
import { Landmark, Users, FileText, Calendar, BadgeCheck, Euro, ClipboardList, Send, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { licencias as initialLicencias, type Licencia } from "@/lib/data/mock";
import { useSettings } from "@/components/SettingsProvider";

const COPY = {
  gl: { kicker:"Módulo 2 · Desafío BFSport", title:"Xestión dixital de entidades náuticas", desc:"Licenzas, cotas, calendario de regatas e xerador rápido de comunicados e actas. Menos papeleo, máis piragüismo.", active:"Licenzas activas", pending:"Pendentes", expired:"Caducadas", licenses:"Licenzas e cotas", newLic:"Nova licenza", save:"Gardar", search:"Buscar licenza, deportista ou club...", calendar:"Calendario de regatas", docs:"Xerador de documentos", docsDesc:"Comunicados e actas listos para compartir.", typeDoc:"Tipo de documento", subject:"Asunto", generate:"Xerar borrador" },
  es: { kicker:"Módulo 2 · Desafío BFSport", title:"Gestión digital de entidades náuticas", desc:"Licencias, cuotas, calendario de regatas y generador rápido de comunicados y actas. Menos papeleo, más piragüismo.", active:"Licencias activas", pending:"Pendientes", expired:"Caducadas", licenses:"Licencias y cuotas", newLic:"Nueva licencia", save:"Guardar", search:"Buscar licencia, deportista o club...", calendar:"Calendario de regatas", docs:"Generador de documentos", docsDesc:"Comunicados y actas listos para compartir.", typeDoc:"Tipo de documento", subject:"Asunto", generate:"Generar borrador" },
  en: { kicker:"Module 2 · BFSport Challenge", title:"Digital management for nautical clubs", desc:"Licenses, fees, regatta calendar and quick generator for announcements and minutes. Less paperwork, more paddling.", active:"Active licenses", pending:"Pending", expired:"Expired", licenses:"Licenses and fees", newLic:"New license", save:"Save", search:"Search license, athlete or club...", calendar:"Regatta calendar", docs:"Document generator", docsDesc:"Announcements and minutes ready to share.", typeDoc:"Document type", subject:"Subject", generate:"Generate draft" },
} as const;

const regatas = [
  { id: "R-01", nombre: "Copa Galicia Sprint - Verducido", fecha: "2026-05-10", lugar: "Embalse de Verducido", estado: "Inscripciones abiertas" },
  { id: "R-02", nombre: "Liga Galega de Mar - Ría de Arousa", fecha: "2026-05-24", lugar: "Vilagarcía de Arousa", estado: "Planificada" },
  { id: "R-03", nombre: "Descenso Internacional do Miño", fecha: "2026-06-14", lugar: "Tui - Goián", estado: "Borrador" },
  { id: "R-04", nombre: "Campionato Galego de Fondo", fecha: "2026-06-28", lugar: "Pontevedra", estado: "Planificada" },
];

export default function ClubesPage() {
  const { settings } = useSettings();
  const copy = COPY[settings.locale];
  const [lics, setLics] = useState<Licencia[]>(initialLicencias);
  const [query, setQuery] = useState("");
  const [tipoDoc, setTipoDoc] = useState<"comunicado" | "acta">("comunicado");
  const [asunto, setAsunto] = useState("Convocatoria de entrenamiento fin de semana");
  const [generado, setGenerado] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newLic, setNewLic] = useState({ deportista: "", club: "", tipo: "Absoluta" as Licencia["tipo"] });

  const filtered = useMemo(() => lics.filter((l) => (l.deportista + l.club + l.id + l.tipo).toLowerCase().includes(query.toLowerCase())), [lics, query]);

  const counts = {
    activas: lics.filter((l) => l.estado === "Activa").length,
    pendientes: lics.filter((l) => l.estado === "Pendiente").length,
    caducadas: lics.filter((l) => l.estado === "Caducada").length,
  };

  function generarDocumento() {
    const fecha = new Date().toLocaleDateString("es-ES");
    if (tipoDoc === "comunicado") {
      setGenerado(`COMUNICADO OFICIAL
Federación Galega de Piragüismo / Club (demo)
Data: ${fecha}

${copy.subject}: ${asunto}

Estimados socios e deportistas:

Póñese en coñecemento da comunidade do club a seguinte información relativa a "${asunto}".

1. Data e hora: [completar]
2. Lugar: [completar]
3. Persoas convocadas: [completar]
4. Material necesario: embarcación asignada, chaleco, auga, roupa técnica.

Rógase confirmación de asistencia antes das 48 horas previas.

Saúdos cordiais,
A Directiva do Club
(Documento xerado por PIRAGU AI 360 - Demo v2.0)`);
    } else {
      setGenerado(`ACTA DE REUNIÓN
Club (demo) · Fegapiraguismo
Data: ${fecha}
Lugar: [sede do club / online]

${copy.subject}: ${asunto}

Asistentes:
- [Nome e cargo]
- [Nome e cargo]

Orde do día:
1. Lectura e aprobación da acta anterior.
2. ${asunto}.
3. Quendas de palabra.
4. Acordos e próximos pasos.

Acordos adoptados:
- [Acordo 1]
- [Acordo 2]

Sen máis asuntos que tratar, levántase a sesión.

A secretaría,
[Nome]
(Documento xerado por PIRAGU AI 360 - Demo v2.0)`);
    }
  }

  function addLicencia(e: React.FormEvent) {
    e.preventDefault();
    if (!newLic.deportista || !newLic.club) return;
    setLics((prev) => [
      { id: `LIC-${2400 + prev.length + 1}`, deportista: newLic.deportista, club: newLic.club, tipo: newLic.tipo, estado: "Pendiente", caducidad: "2026-12-31" },
      ...prev,
    ]);
    setNewLic({ deportista: "", club: "", tipo: "Absoluta" });
    setShowAdd(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{copy.kicker}</p>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300 ring-1 ring-blue-400/20">
            <Landmark size={20} />
          </span>
          {copy.title}
        </h1>
        <p className="mt-2 text-white/60 max-w-2xl">
          {copy.desc}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <div className="flex items-center justify-between"><p className="text-xs text-white/50">{copy.active}</p><BadgeCheck size={16} className="text-emerald-300" /></div>
          <p className="mt-1 text-2xl font-bold text-white">{counts.activas}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <div className="flex items-center justify-between"><p className="text-xs text-white/50">{copy.pending}</p><ClipboardList size={16} className="text-amber-300" /></div>
          <p className="mt-1 text-2xl font-bold text-amber-300">{counts.pendientes}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <div className="flex items-center justify-between"><p className="text-xs text-white/50">{copy.expired}</p><Euro size={16} className="text-orange-300" /></div>
          <p className="mt-1 text-2xl font-bold text-orange-300">{counts.caducadas}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-6">
          {/* Licencias */}
          <div className="rounded-2xl border border-white/10 bg-ocean-800/40 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-white/10">
              <div>
                <h2 className="font-semibold text-white flex items-center gap-2"><Users size={18} className="text-blue-300" /> {copy.licenses}</h2>
                <p className="text-xs text-white/45 mt-0.5">Gestión federativa de deportistas</p>
              </div>
              <button onClick={() => setShowAdd((v) => !v)} className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 hover:border-cyan-electric/30 hover:text-cyan-electric">
                <Plus size={14} /> {copy.newLic}
              </button>
            </div>
            {showAdd && (
              <form onSubmit={addLicencia} className="grid gap-3 sm:grid-cols-4 p-4 border-b border-white/10 bg-white/[0.02]">
                <input value={newLic.deportista} onChange={(e) => setNewLic({ ...newLic, deportista: e.target.value })} placeholder="Deportista" className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-electric/50" required />
                <input value={newLic.club} onChange={(e) => setNewLic({ ...newLic, club: e.target.value })} placeholder="Club" className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-electric/50" required />
                <select value={newLic.tipo} onChange={(e) => setNewLic({ ...newLic, tipo: e.target.value as Licencia["tipo"] })} className="rounded-lg border border-white/10 bg-ocean-900 px-3 py-2 text-sm text-white">
                  {["Absoluta","Menor","Técnico","Turística"].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <button type="submit" className="rounded-lg bg-cyan-electric px-3 py-2 text-sm font-semibold text-ocean-950">Guardar</button>
              </form>
            )}
            <div className="p-4 border-b border-white/10">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={copy.search} className="w-full sm:max-w-sm rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-electric/50" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-white/[0.03] text-white/50 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">ID</th>
                    <th className="text-left px-4 py-3 font-medium">Deportista</th>
                    <th className="text-left px-4 py-3 font-medium">Club</th>
                    <th className="text-left px-4 py-3 font-medium">Tipo</th>
                    <th className="text-left px-4 py-3 font-medium">Estado</th>
                    <th className="text-left px-4 py-3 font-medium">Caducidad</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((l) => (
                    <tr key={l.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                      <td className="px-4 py-3 text-white/50 font-mono text-xs">{l.id}</td>
                      <td className="px-4 py-3 text-white font-medium">{l.deportista}</td>
                      <td className="px-4 py-3 text-white/70">{l.club}</td>
                      <td className="px-4 py-3 text-white/70">{l.tipo}</td>
                      <td className="px-4 py-3">
                        <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium",
                          l.estado === "Activa" ? "bg-emerald-400/10 text-emerald-300 border-emerald-400/20" :
                          l.estado === "Pendiente" ? "bg-amber-400/10 text-amber-300 border-amber-400/20" :
                          "bg-rescue/10 text-orange-300 border-rescue/30"
                        )}>{l.estado}</span>
                      </td>
                      <td className="px-4 py-3 text-white/60 text-xs">{l.caducidad}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Calendario regatas */}
          <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5">
            <h2 className="font-semibold text-white flex items-center gap-2 mb-4"><Calendar size={18} className="text-blue-300" /> {copy.calendar}</h2>
            <div className="space-y-3">
              {regatas.map((r) => (
                <div key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
                  <div>
                    <p className="text-white font-medium">{r.nombre}</p>
                    <p className="text-xs text-white/45 mt-0.5">{r.lugar} · {r.fecha}</p>
                  </div>
                  <span className="self-start sm:self-auto rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-white/70">{r.estado}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* {copy.docs} */}
        <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5 self-start">
          <h2 className="font-semibold text-white flex items-center gap-2 mb-1"><FileText size={18} className="text-blue-300" /> {copy.docs}</h2>
          <p className="text-xs text-white/45 mb-4">{copy.docsDesc}</p>
          <div className="space-y-3">
            <label className="block text-sm">
              <span className="text-white/70">{copy.typeDoc}</span>
              <select value={tipoDoc} onChange={(e) => setTipoDoc(e.target.value as "comunicado" | "acta")} className="mt-1 w-full rounded-lg border border-white/10 bg-ocean-900 px-3 py-2 text-white outline-none focus:border-cyan-electric/50">
                <option value="comunicado">Comunicado oficial</option>
                <option value="acta">Acta de junta / entrenamiento</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-white/70">{copy.subject}</span>
              <input value={asunto} onChange={(e) => setAsunto(e.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50" />
            </label>
            <button onClick={generarDocumento} className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition">
              <Send size={14} /> {copy.generate}
            </button>
            <textarea
              value={generado}
              onChange={(e) => setGenerado(e.target.value)}
              placeholder="El borrador aparecerá aquí..."
              rows={16}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/85 placeholder:text-white/25 outline-none focus:border-cyan-electric/50 font-mono"
            />
            <p className="text-[10px] text-white/35">Demo: plantilla generada localmente. Con el motor LLM activo, PIRAGU AI puede redactar y adaptar el documento al contexto real del club.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
