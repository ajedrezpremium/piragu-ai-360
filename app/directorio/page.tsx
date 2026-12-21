"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  BookOpen,
  Building2,
  Compass,
  ExternalLink,
  Globe2,
  GraduationCap,
  Landmark,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DIRECTORIO,
  DIRECTORIO_STATS,
  type Ambito,
  type EntidadDirectorio,
  type TipoEntidad,
} from "@/lib/data/directorio";
import { useSettings, type Locale } from "@/components/SettingsProvider";

const COPY = {
  gl: {
    kicker: "V3.0 · Rede de piragüismo",
    title: "Directorio de organismos, clubes e escolas",
    desc: "Atopa federacións, organismos, clubs e escolas de piragüismo en Galicia, España e no ámbito internacional. Fichas con contacto, web e etiquetas para orientar a túa práctica ou xestión.",
    searchLabel: "Buscar no directorio",
    searchPlaceholder: "Busca por nome, cidade, provincia ou etiqueta…",
    scopeAll: "Todos os ámbitos",
    typeAll: "Todos os tipos",
    onlyVerified: "Só verificadas",
    clear: "Limpar filtros",
    results: (n: number) => `${n} ${n === 1 ? "entidade" : "entidades"}`,
    statTotal: "Entidades",
    statGalicia: "En Galicia",
    statSpain: "En España",
    statIntl: "Internacionais",
    statVerified: "Verificadas",
    verified: "Verificada",
    demo: "Ficha orientativa",
    web: "Web",
    email: "Correo",
    phone: "Teléfono",
    noWeb: "Web non dispoñible",
    emptyTitle: "Sen resultados",
    emptyDesc: "Proba con outro termo de busca ou elimina algún filtro.",
    noteTitle: "Sobre as fichas",
    note: "As fichas marcadas como verificadas apuntan a canles oficiais de referencia. As fichas orientativas son exemplos demo creados para poboar o directorio e poden requirir confirmación antes de facer calquera trámite, reserva ou contacto. Para engadir ou corrixir unha entidade, escríbenos desde a páxina de contacto.",
    cta: "Suxerir unha entidade",
  },
  es: {
    kicker: "V3.0 · Red de piragüismo",
    title: "Directorio de organismos, clubes y escuelas",
    desc: "Encuentra federaciones, organismos, clubes y escuelas de piragüismo en Galicia, España y el ámbito internacional. Fichas con contacto, web y etiquetas para orientar tu práctica o gestión.",
    searchLabel: "Buscar en el directorio",
    searchPlaceholder: "Busca por nombre, ciudad, provincia o etiqueta…",
    scopeAll: "Todos los ámbitos",
    typeAll: "Todos los tipos",
    onlyVerified: "Solo verificadas",
    clear: "Limpiar filtros",
    results: (n: number) => `${n} ${n === 1 ? "entidad" : "entidades"}`,
    statTotal: "Entidades",
    statGalicia: "En Galicia",
    statSpain: "En España",
    statIntl: "Internacionales",
    statVerified: "Verificadas",
    verified: "Verificada",
    demo: "Ficha orientativa",
    web: "Web",
    email: "Correo",
    phone: "Teléfono",
    noWeb: "Web no disponible",
    emptyTitle: "Sin resultados",
    emptyDesc: "Prueba con otro término de búsqueda o elimina algún filtro.",
    noteTitle: "Sobre las fichas",
    note: "Las fichas marcadas como verificadas apuntan a canales oficiales de referencia. Las fichas orientativas son ejemplos demo creados para poblar el directorio y pueden requerir confirmación antes de realizar cualquier trámite, reserva o contacto. Para añadir o corregir una entidad, escríbenos desde la página de contacto.",
    cta: "Sugerir una entidad",
  },
  en: {
    kicker: "V3.0 · Canoeing network",
    title: "Directory of organisations, clubs and schools",
    desc: "Find canoeing federations, organisations, clubs and schools in Galicia, Spain and worldwide. Profiles include contact details, website and tags to guide your paddling or club management.",
    searchLabel: "Search the directory",
    searchPlaceholder: "Search by name, city, province or tag…",
    scopeAll: "All scopes",
    typeAll: "All types",
    onlyVerified: "Verified only",
    clear: "Clear filters",
    results: (n: number) => `${n} ${n === 1 ? "entity" : "entities"}`,
    statTotal: "Entities",
    statGalicia: "In Galicia",
    statSpain: "In Spain",
    statIntl: "International",
    statVerified: "Verified",
    verified: "Verified",
    demo: "Guidance profile",
    web: "Website",
    email: "Email",
    phone: "Phone",
    noWeb: "Website not available",
    emptyTitle: "No results",
    emptyDesc: "Try a different search term or remove a filter.",
    noteTitle: "About these profiles",
    note: "Profiles marked as verified point to official reference channels. Guidance profiles are demo examples created to populate the directory and may need confirmation before any procedure, booking or contact. To add or correct an entity, write to us from the contact page.",
    cta: "Suggest an entity",
  },
} as const;

const SCOPE_LABEL: Record<Ambito, Record<Locale, string>> = {
  Galicia: { gl: "Galicia", es: "Galicia", en: "Galicia" },
  España: { gl: "España", es: "España", en: "Spain" },
  Internacional: { gl: "Internacional", es: "Internacional", en: "International" },
};

const TYPE_LABEL: Record<TipoEntidad, Record<Locale, string>> = {
  Federación: { gl: "Federación", es: "Federación", en: "Federation" },
  Organismo: { gl: "Organismo", es: "Organismo", en: "Organisation" },
  Club: { gl: "Club", es: "Club", en: "Club" },
  Escuela: { gl: "Escola", es: "Escuela", en: "School" },
  Institución: { gl: "Institución", es: "Institución", en: "Institution" },
};

const SCOPES: Ambito[] = ["Galicia", "España", "Internacional"];
const TYPES: TipoEntidad[] = ["Federación", "Organismo", "Club", "Escuela", "Institución"];

const TYPE_ICON: Record<TipoEntidad, React.ReactNode> = {
  Federación: <ShieldCheck size={15} />,
  Organismo: <Building2 size={15} />,
  Club: <Users size={15} />,
  Escuela: <GraduationCap size={15} />,
  Institución: <Landmark size={15} />,
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function EntityCard({ entity, locale }: { entity: EntidadDirectorio; locale: Locale }) {
  const copy = COPY[locale];
  const location = [entity.ciudad, entity.provincia && entity.provincia !== entity.ciudad ? entity.provincia : null, entity.pais]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="flex h-full flex-col rounded-2xl border border-white/10 bg-ocean-800/40 p-5 transition hover:border-cyan-electric/35 hover:bg-ocean-800/65">
      <div className="flex items-start justify-between gap-3">
        <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-electric/10 text-cyan-electric ring-1 ring-cyan-electric/20">
          {TYPE_ICON[entity.tipo]}
        </div>
        <div className="flex flex-wrap justify-end gap-1.5">
          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-white/65">
            {SCOPE_LABEL[entity.ambito][locale]}
          </span>
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 text-[10px] font-medium",
              entity.verificada
                ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                : "border-amber-400/20 bg-amber-400/10 text-amber-200"
            )}
          >
            {entity.verificada ? copy.verified : copy.demo}
          </span>
        </div>
      </div>

      <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-electric/85">
        {TYPE_LABEL[entity.tipo][locale]}
      </p>
      <h2 className="mt-1 text-base font-semibold leading-snug text-white">{entity.nombre}</h2>
      <p className="mt-1.5 flex items-start gap-1.5 text-xs text-white/50">
        <MapPin size={13} className="mt-0.5 shrink-0 text-cyan-electric/70" />
        <span>{location}</span>
      </p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-white/65">{entity.descripcion[locale]}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {entity.etiquetas.slice(0, 4).map((tag) => (
          <span key={tag} className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[10px] text-white/50">
            #{tag}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
        {entity.web ? (
          <a
            href={entity.web}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-electric/25 bg-cyan-electric/10 px-2.5 py-1.5 text-xs font-medium text-cyan-electric transition hover:bg-cyan-electric/20"
          >
            <Globe2 size={13} /> {copy.web} <ExternalLink size={11} />
          </a>
        ) : (
          <span className="text-[11px] text-white/35">{copy.noWeb}</span>
        )}
        {entity.email && (
          <a
            href={`mailto:${entity.email}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-white/70 transition hover:border-cyan-electric/30 hover:text-cyan-electric"
            title={entity.email}
          >
            <Mail size={13} /> {copy.email}
          </a>
        )}
        {entity.telefono && (
          <a
            href={`tel:${entity.telefono.replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-white/70 transition hover:border-cyan-electric/30 hover:text-cyan-electric"
          >
            <Phone size={13} /> {entity.telefono}
          </a>
        )}
        {entity.verificada && <BadgeCheck size={15} className="ml-auto text-emerald-300" aria-hidden="true" />}
      </div>
    </article>
  );
}

export default function DirectorioPage() {
  const { settings } = useSettings();
  const locale = settings.locale;
  const copy = COPY[locale];

  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"Todos" | Ambito>("Todos");
  const [type, setType] = useState<"Todos" | TipoEntidad>("Todos");
  const [onlyVerified, setOnlyVerified] = useState(false);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return DIRECTORIO.filter((entity) => {
      if (scope !== "Todos" && entity.ambito !== scope) return false;
      if (type !== "Todos" && entity.tipo !== type) return false;
      if (onlyVerified && !entity.verificada) return false;
      if (!q) return true;
      const haystack = normalize(
        [
          entity.nombre,
          entity.tipo,
          entity.ambito,
          entity.ciudad,
          entity.provincia || "",
          entity.pais,
          entity.descripcion[locale],
          entity.etiquetas.join(" "),
        ].join(" ")
      );
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [query, scope, type, onlyVerified, locale]);

  const hasFilters = query.trim() !== "" || scope !== "Todos" || type !== "Todos" || onlyVerified;

  function clearFilters() {
    setQuery("");
    setScope("Todos");
    setType("Todos");
    setOnlyVerified(false);
  }

  const stats = [
    { label: copy.statTotal, value: DIRECTORIO_STATS.total, icon: BookOpen },
    { label: copy.statGalicia, value: DIRECTORIO_STATS.galicia, icon: Compass },
    { label: copy.statSpain, value: DIRECTORIO_STATS.espana, icon: Landmark },
    { label: copy.statIntl, value: DIRECTORIO_STATS.internacional, icon: Globe2 },
    { label: copy.statVerified, value: DIRECTORIO_STATS.verificadas, icon: BadgeCheck },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-cyan-electric">{copy.kicker}</p>
        <h1 className="flex items-center gap-3 text-3xl font-bold text-white">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-electric/10 text-cyan-electric ring-1 ring-cyan-electric/20">
            <BookOpen size={20} />
          </span>
          {copy.title}
        </h1>
        <p className="mt-3 leading-relaxed text-white/60">{copy.desc}</p>
      </header>

      <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" aria-label={copy.kicker}>
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-white/50">{s.label}</p>
                <Icon size={15} className="text-cyan-electric/70" />
              </div>
              <p className="mt-1 text-2xl font-bold text-white">{s.value}</p>
            </div>
          );
        })}
      </section>

      <section className="mb-6 rounded-2xl border border-white/10 bg-ocean-800/40 p-4 sm:p-5" aria-label={copy.searchLabel}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">{copy.searchLabel}</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-9 pr-9 text-sm text-white outline-none placeholder:text-white/35 focus:border-cyan-electric/50"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-white/40 hover:text-white"
                aria-label={copy.clear}
              >
                <X size={14} />
              </button>
            )}
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="directorio-tipo">
              {copy.typeAll}
            </label>
            <select
              id="directorio-tipo"
              value={type}
              onChange={(e) => setType(e.target.value as "Todos" | TipoEntidad)}
              className="rounded-lg border border-white/10 bg-ocean-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-electric/50"
            >
              <option value="Todos">{copy.typeAll}</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABEL[t][locale]}
                </option>
              ))}
            </select>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white/70">
              <input
                type="checkbox"
                checked={onlyVerified}
                onChange={(e) => setOnlyVerified(e.target.checked)}
                className="h-4 w-4 accent-cyan-electric"
              />
              {copy.onlyVerified}
            </label>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white/65 transition hover:border-cyan-electric/30 hover:text-cyan-electric"
              >
                <RotateCcw size={14} /> {copy.clear}
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setScope("Todos")}
            aria-pressed={scope === "Todos"}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition",
              scope === "Todos"
                ? "border-cyan-electric/50 bg-cyan-electric/15 text-cyan-electric"
                : "border-white/10 bg-white/5 text-white/60 hover:border-white/25 hover:text-white"
            )}
          >
            {copy.scopeAll}
          </button>
          {SCOPES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              aria-pressed={scope === s}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                scope === s
                  ? "border-cyan-electric/50 bg-cyan-electric/15 text-cyan-electric"
                  : "border-white/10 bg-white/5 text-white/60 hover:border-white/25 hover:text-white"
              )}
            >
              {SCOPE_LABEL[s][locale]}
            </button>
          ))}
          <span className="ml-auto text-xs text-white/45" aria-live="polite">
            {copy.results(filtered.length)}
          </span>
        </div>
      </section>

      {filtered.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((entity) => (
            <EntityCard key={entity.id} entity={entity} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/15 bg-ocean-800/30 px-6 py-14 text-center">
          <Search size={26} className="mx-auto mb-3 text-white/35" />
          <h2 className="font-semibold text-white">{copy.emptyTitle}</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-white/55">{copy.emptyDesc}</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-4 py-2 text-sm font-semibold text-ocean-950 transition hover:bg-cyan-glow"
          >
            <RotateCcw size={14} /> {copy.clear}
          </button>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-cyan-electric/15 bg-cyan-electric/[0.04] p-5 md:flex-row md:items-start md:justify-between">
        <div className="max-w-3xl">
          <h2 className="text-sm font-semibold text-white">{copy.noteTitle}</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-white/55">{copy.note}</p>
        </div>
        <a
          href="mailto:kayak-canoa@fegapi.org?subject=PIRAGU%20AI%20360%20-%20Directorio"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-cyan-electric/30 bg-cyan-electric/10 px-3.5 py-2 text-xs font-semibold text-cyan-electric transition hover:bg-cyan-electric/20"
        >
          <Mail size={14} /> {copy.cta}
        </a>
      </div>
    </div>
  );
}
