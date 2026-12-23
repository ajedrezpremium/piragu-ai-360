"use client";

import { useMemo, useState } from "react";
import {
  Wrench,
  Package,
  QrCode,
  AlertCircle,
  CheckCircle2,
  Clock,
  X,
  Search,
  Filter,
  Plus,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { inventarioMaterial as initialMaterial, type Material } from "@/lib/data/mock";
import { useSettings } from "@/components/SettingsProvider";

const COPY = {
  gl: { kicker:"Módulo 4 · Desafío BFSport", title:"Inventario e xestión do material náutico", desc:"Catálogo de flota, estados operativos, ficha QR por embarcación e historial de incidencias. Control total do ciclo de vida do material.", add:"Alta de material", all:"Todos os estados", search:"Buscar por nome, ID, club ou tipo...", colId:"ID", colMat:"Material", colType:"Tipo", colClub:"Club", colStatus:"Estado", colMaint:"Últ. mant.", colHours:"Horas", colActions:"Accións", ficha:"Ficha / QR", empty:"Non hai material que coincida co filtro.", newItem:"Alta de novo material", name:"Nome / modelo", save:"Gardar material" },
  es: { kicker:"Módulo 4 · Desafío BFSport", title:"Inventario y gestión del material náutico", desc:"Catálogo de flota, estados operativos, ficha QR por embarcación e historial de incidencias. Control total del ciclo de vida del material.", add:"Alta de material", all:"Todos los estados", search:"Buscar por nombre, ID, club o tipo...", colId:"ID", colMat:"Material", colType:"Tipo", colClub:"Club", colStatus:"Estado", colMaint:"Últ. mant.", colHours:"Horas", colActions:"Acciones", ficha:"Ficha / QR", empty:"No hay material que coincida con el filtro.", newItem:"Alta de nuevo material", name:"Nombre / modelo", save:"Guardar material" },
  en: { kicker:"Module 4 · BFSport Challenge", title:"Nautical equipment inventory and management", desc:"Fleet catalog, operational states, QR sheet per boat and incident history. Full lifecycle control.", add:"Add equipment", all:"All statuses", search:"Search by name, ID, club or type...", colId:"ID", colMat:"Equipment", colType:"Type", colClub:"Club", colStatus:"Status", colMaint:"Last maint.", colHours:"Hours", colActions:"Actions", ficha:"Sheet / QR", empty:"No equipment matches the filter.", newItem:"New equipment", name:"Name / model", save:"Save equipment" },
} as const;

type Estado = Material["estado"];
const ESTADOS: Estado[] = ["Operativo", "En uso", "En revisión", "En reparación"];

const estadoStyles: Record<Estado, string> = {
  "Operativo": "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
  "En uso": "bg-cyan-electric/10 text-cyan-electric border-cyan-electric/20",
  "En revisión": "bg-amber-400/10 text-amber-300 border-amber-400/20",
  "En reparación": "bg-rescue/10 text-orange-300 border-rescue/30",
};

const estadoIcon: Record<Estado, React.ReactNode> = {
  "Operativo": <CheckCircle2 size={12} />,
  "En uso": <Clock size={12} />,
  "En revisión": <AlertCircle size={12} />,
  "En reparación": <Wrench size={12} />,
};

export default function InventarioPage() {
  const { settings } = useSettings();
  const copy = COPY[settings.locale];
  const [items, setItems] = useState<Material[]>(initialMaterial);
  const [query, setQuery] = useState("");
  const [filterEstado, setFilterEstado] = useState<"Todos" | Estado>("Todos");
  const [selected, setSelected] = useState<Material | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newItem, setNewItem] = useState({ nombre: "", tipo: "K1" as Material["tipo"], club: "" });

  const filtered = useMemo(() => {
    return items.filter((i) => {
      const matchQ = (i.nombre + " " + i.id + " " + i.club + " " + i.tipo).toLowerCase().includes(query.toLowerCase());
      const matchE = filterEstado === "Todos" || i.estado === filterEstado;
      return matchQ && matchE;
    });
  }, [items, query, filterEstado]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { Todos: items.length };
    for (const e of ESTADOS) c[e] = items.filter((i) => i.estado === e).length;
    return c;
  }, [items]);

  function updateEstado(id: string, estado: Estado) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, estado } : i)));
    setSelected((prev) => (prev && prev.id === id ? { ...prev, estado } : prev));
  }

  function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!newItem.nombre || !newItem.club) return;
    const item: Material = {
      id: `MAT-${String(items.length + 1).padStart(3, "0")}`,
      nombre: newItem.nombre,
      tipo: newItem.tipo,
      club: newItem.club,
      estado: "Operativo",
      ultimoMantenimiento: new Date().toISOString().slice(0, 10),
      horasUso: 0,
    };
    setItems((prev) => [item, ...prev]);
    setNewItem({ nombre: "", tipo: "K1", club: "" });
    setShowNew(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{copy.kicker}</p>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/20">
              <Package size={20} />
            </span>
            {copy.title}
          </h1>
          <p className="mt-2 text-white/60 max-w-2xl">
            {copy.desc}
          </p>
        </div>
        <button
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-2 self-start rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition"
        >
          <Plus size={16} /> Alta de material
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {ESTADOS.map((e) => (
          <button
            key={e}
            onClick={() => setFilterEstado((prev) => (prev === e ? "Todos" : e))}
            className={cn(
              "rounded-xl border p-4 text-left transition",
              filterEstado === e ? "border-cyan-electric/40 bg-cyan-electric/5" : "border-white/10 bg-ocean-800/40 hover:border-white/20"
            )}
          >
            <div className="flex items-center justify-between">
              <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium", estadoStyles[e])}>
                {estadoIcon[e]} {e}
              </span>
              <span className="text-2xl font-bold text-white">{counts[e]}</span>
            </div>
            <p className="mt-2 text-[11px] text-white/55">
              {e === "Operativo" && "Listo para asignar"}
              {e === "En uso" && "Actualmente en agua/sesión"}
              {e === "En revisión" && "Requiere inspección"}
              {e === "En reparación" && "Fuera de servicio temporal"}
            </p>
          </button>
        ))}
      </div>

      {/* New item form */}
      {showNew && (
        <div className="mb-6 rounded-2xl border border-cyan-electric/20 bg-ocean-800/60 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">{copy.newItem}</h2>
            <button onClick={() => setShowNew(false)} className="text-white/55 hover:text-white"><X size={18} /></button>
          </div>
          <form onSubmit={addItem} className="grid gap-3 sm:grid-cols-4">
            <label className="text-sm sm:col-span-2">
              <span className="text-white/70">{copy.name}</span>
              <input value={newItem.nombre} onChange={(e) => setNewItem({ ...newItem, nombre: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50" placeholder="Ej: Nelo K1 Cinco" required />
            </label>
            <label className="text-sm">
              <span className="text-white/70">{copy.colType}</span>
              <select value={newItem.tipo} onChange={(e) => setNewItem({ ...newItem, tipo: e.target.value as Material["tipo"] })} className="mt-1 w-full rounded-lg border border-white/10 bg-ocean-900 px-3 py-2 text-white outline-none focus:border-cyan-electric/50">
                {["K1","K2","C1","C2","Kayak Mar","Dragón","Pala","Chaleco"].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className="text-sm">
              <span className="text-white/70">{copy.colClub}</span>
              <input value={newItem.club} onChange={(e) => setNewItem({ ...newItem, club: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50" placeholder="Nombre del club" required />
            </label>
            <div className="sm:col-span-4">
              <button type="submit" className="rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition">{copy.save}</button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/55" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.search}
            className="w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-white/55 outline-none focus:border-cyan-electric/50"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-white/55" />
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value as "Todos" | Estado)}
            className="rounded-lg border border-white/10 bg-ocean-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-electric/50"
          >
            <option value="Todos">{copy.all}</option>
            {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
      </div>

      {/* Catalog table */}
      <div className="rounded-2xl border border-white/10 bg-ocean-800/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-white/50 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3 font-medium">{copy.colId}</th>
                <th className="text-left px-4 py-3 font-medium">{copy.colMat}</th>
                <th className="text-left px-4 py-3 font-medium">{copy.colType}</th>
                <th className="text-left px-4 py-3 font-medium">{copy.colClub}</th>
                <th className="text-left px-4 py-3 font-medium">{copy.colStatus}</th>
                <th className="text-left px-4 py-3 font-medium">{copy.colMaint}</th>
                <th className="text-left px-4 py-3 font-medium">{copy.colHours}</th>
                <th className="text-left px-4 py-3 font-medium">{copy.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                  <td className="px-4 py-3 text-white/50 font-mono text-xs">{item.id}</td>
                  <td className="px-4 py-3">
                    <div className="text-white font-medium">{item.nombre}</div>
                    {item.incidencia && <div className="text-[11px] text-orange-300/80 mt-0.5">⚠ {item.incidencia}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-white/5 border border-white/10 px-2 py-1 text-xs text-white/75">{item.tipo}</span>
                  </td>
                  <td className="px-4 py-3 text-white/70">{item.club}</td>
                  <td className="px-4 py-3">
                    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium", estadoStyles[item.estado])}>
                      {estadoIcon[item.estado]} {item.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/60 text-xs">{item.ultimoMantenimiento}</td>
                  <td className="px-4 py-3 text-white/60 text-xs">{item.horasUso} h</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelected(item)}
                        className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] text-white/80 hover:border-cyan-electric/30 hover:text-cyan-electric transition"
                      >
                        <QrCode size={12} /> Ficha / QR
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-white/55">{copy.empty}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail / QR modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-ocean-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
              <div>
                <p className="text-xs text-cyan-electric font-mono">{selected.id}</p>
                <h3 className="text-xl font-semibold text-white mt-1">{selected.nombre}</h3>
                <p className="text-sm text-white/50">{selected.tipo} · {selected.club}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white"><X size={18} /></button>
            </div>
            <div className="grid gap-6 p-5 md:grid-cols-[1fr_auto]">
              <div className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/55 mb-2">Estado actual</p>
                  <div className="flex flex-wrap gap-2">
                    {ESTADOS.map((e) => (
                      <button
                        key={e}
                        onClick={() => updateEstado(selected.id, e)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                          selected.estado === e ? estadoStyles[e] : "border-white/10 text-white/50 hover:border-white/25 hover:text-white/80"
                        )}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-white/[0.03] border border-white/5 p-3">
                    <p className="text-white/55 text-xs">Último mantenimiento</p>
                    <p className="text-white mt-1">{selected.ultimoMantenimiento}</p>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] border border-white/5 p-3">
                    <p className="text-white/55 text-xs">Horas de uso</p>
                    <p className="text-white mt-1">{selected.horasUso} h</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/55 mb-2 flex items-center gap-2"><History size={12} /> Historial de incidencias</p>
                  <div className="space-y-2 text-sm">
                    {selected.incidencia ? (
                      <div className="rounded-lg border border-rescue/20 bg-rescue/5 p-3">
                        <p className="text-orange-200 font-medium">Incidencia activa</p>
                        <p className="text-white/70 mt-1">{selected.incidencia}</p>
                        <p className="text-[11px] text-white/55 mt-2">Reportada · pendiente de cierre (demo)</p>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3 text-emerald-200/90">
                        Sin incidencias activas. Material en condición operativa.
                      </div>
                    )}
                    <div className="rounded-lg border border-white/5 bg-white/[0.02] p-3 text-white/60">
                      <p className="text-white/70">Último mantenimiento registrado</p>
                      <p className="text-[11px] text-white/55 mt-1">{selected.ultimoMantenimiento} · Revisión general y limpieza.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="rounded-xl bg-white p-3">
                  {/* QR via public API (demo). Encodes the ficha URL/ID. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(`PIRAGU-AI-360|${selected.id}|${selected.nombre}|${selected.club}`)}&bgcolor=ffffff&color=0A192F&margin=8`}
                    alt={`QR ${selected.id}`}
                    width={160}
                    height={160}
                    className="h-40 w-40"
                  />
                </div>
                <p className="text-[11px] text-white/55 text-center max-w-[180px]">
                  Ficha QR · {selected.id}
                  <br />
                  Escanea para abrir la ficha del material.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
