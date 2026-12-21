"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Image as ImageIcon, MapPin, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  GALERIA,
  GALERIA_CATEGORIAS,
  GALERIA_CATEGORIA_LABELS,
  type GaleriaCategoria,
} from "@/lib/data/galeria";
import { useSettings, type Locale } from "@/components/SettingsProvider";

const COPY = {
  gl: {
    kicker: "V3.0 · Galería visual",
    title: "Galería do piragüismo galego",
    desc: "Un percorrido visual polas rías, embalses, ríos e clubs de Galicia: sprint, kayak de mar, slalom, natureza, base e eventos. Ilustracións vectoriais lixeiras e accesibles.",
    all: "Todas",
    results: (n: number) => `${n} ${n === 1 ? "imaxe" : "imaxes"}`,
    open: "Ampliar imaxe",
    close: "Pechar galería",
    prev: "Imaxe anterior",
    next: "Imaxe seguinte",
    location: "Lugar",
    counter: (i: number, n: number) => `${i} de ${n}`,
    filterLabel: "Filtrar por categoría",
    note: "Ilustracións vectoriais orixinais creadas para a demo de PIRAGU AI 360. As imaxes cárganse localmente e non dependen de servizos externos.",
  },
  es: {
    kicker: "V3.0 · Galería visual",
    title: "Galería del piragüismo gallego",
    desc: "Un recorrido visual por las rías, embalses, ríos y clubes de Galicia: sprint, kayak de mar, slalom, naturaleza, base y eventos. Ilustraciones vectoriales ligeras y accesibles.",
    all: "Todas",
    results: (n: number) => `${n} ${n === 1 ? "imagen" : "imágenes"}`,
    open: "Ampliar imagen",
    close: "Cerrar galería",
    prev: "Imagen anterior",
    next: "Imagen siguiente",
    location: "Lugar",
    counter: (i: number, n: number) => `${i} de ${n}`,
    filterLabel: "Filtrar por categoría",
    note: "Ilustraciones vectoriales originales creadas para la demo de PIRAGU AI 360. Las imágenes se cargan localmente y no dependen de servicios externos.",
  },
  en: {
    kicker: "V3.0 · Visual gallery",
    title: "Galician canoeing gallery",
    desc: "A visual journey through Galicia's estuaries, reservoirs, rivers and clubs: sprint, sea kayaking, slalom, nature, grassroots and events. Lightweight, accessible vector illustrations.",
    all: "All",
    results: (n: number) => `${n} ${n === 1 ? "image" : "images"}`,
    open: "Enlarge image",
    close: "Close gallery",
    prev: "Previous image",
    next: "Next image",
    location: "Location",
    counter: (i: number, n: number) => `${i} of ${n}`,
    filterLabel: "Filter by category",
    note: "Original vector illustrations created for the PIRAGU AI 360 demo. Images are loaded locally and do not depend on external services.",
  },
} as const;

export default function GaleriaPage() {
  const { settings } = useSettings();
  const locale: Locale = settings.locale;
  const copy = COPY[locale];

  const [category, setCategory] = useState<"todas" | GaleriaCategoria>("todas");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const items = useMemo(
    () => (category === "todas" ? GALERIA : GALERIA.filter((item) => item.categoria === category)),
    [category]
  );

  const selectedIndex = useMemo(
    () => (selectedId ? items.findIndex((item) => item.id === selectedId) : -1),
    [items, selectedId]
  );
  const selected = selectedIndex >= 0 ? items[selectedIndex] : null;

  const close = useCallback(() => setSelectedId(null), []);
  const go = useCallback(
    (delta: number) => {
      if (items.length === 0) return;
      setSelectedId((current) => {
        const currentIndex = items.findIndex((item) => item.id === current);
        if (currentIndex < 0) return items[0].id;
        const nextIndex = (currentIndex + delta + items.length) % items.length;
        return items[nextIndex].id;
      });
    },
    [items]
  );

  // Close lightbox if the active category filter removes the selected image.
  useEffect(() => {
    if (selectedId && selectedIndex < 0) setSelectedId(null);
  }, [selectedId, selectedIndex]);

  // Keyboard navigation, focus handling and scroll lock while lightbox is open.
  useEffect(() => {
    if (!selected) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 30);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [selected, close, go]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-cyan-electric">{copy.kicker}</p>
        <h1 className="flex items-center gap-3 text-3xl font-bold text-white">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-electric/10 text-cyan-electric ring-1 ring-cyan-electric/20">
            <ImageIcon size={20} />
          </span>
          {copy.title}
        </h1>
        <p className="mt-3 leading-relaxed text-white/60">{copy.desc}</p>
      </header>

      <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label={copy.filterLabel}>
        <button
          type="button"
          onClick={() => setCategory("todas")}
          aria-pressed={category === "todas"}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
            category === "todas"
              ? "border-cyan-electric/50 bg-cyan-electric/15 text-cyan-electric"
              : "border-white/10 bg-white/5 text-white/60 hover:border-white/25 hover:text-white"
          )}
        >
          {copy.all}
        </button>
        {GALERIA_CATEGORIAS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
              category === c
                ? "border-cyan-electric/50 bg-cyan-electric/15 text-cyan-electric"
                : "border-white/10 bg-white/5 text-white/60 hover:border-white/25 hover:text-white"
            )}
          >
            {GALERIA_CATEGORIA_LABELS[c][locale]}
          </button>
        ))}
        <span className="ml-auto text-xs text-white/45" aria-live="polite">
          {copy.results(items.length)}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedId(item.id)}
            aria-label={`${copy.open}: ${item.titulo[locale]}`}
            className="group relative block aspect-[3/2] w-full overflow-hidden rounded-2xl border border-white/10 bg-ocean-800/50 text-left transition hover:border-cyan-electric/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric/70"
          >
            <Image
              src={item.src}
              alt={item.alt[locale]}
              width={1200}
              height={800}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              priority={index < 3}
              unoptimized
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#04101f]/95 via-[#04101f]/20 to-transparent" />
            <div className="absolute left-3 top-3 flex items-center gap-2">
              <span className="rounded-full border border-white/15 bg-[#04101f]/70 px-2.5 py-1 text-[10px] font-medium text-cyan-100 backdrop-blur-sm">
                {GALERIA_CATEGORIA_LABELS[item.categoria][locale]}
              </span>
            </div>
            <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#04101f]/65 text-cyan-100 opacity-80 backdrop-blur-sm transition group-hover:opacity-100 group-hover:bg-cyan-electric group-hover:text-ocean-950">
              <Expand size={14} />
            </span>
            <div className="absolute inset-x-0 bottom-0 p-4">
              <h2 className="text-base font-semibold leading-snug text-slate-50">{item.titulo[locale]}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-300">
                <MapPin size={11} className="text-cyan-300" /> {item.lugar}
              </p>
            </div>
          </button>
        ))}
      </div>

      <p className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-white/45">
        {copy.note}
      </p>

      {selected && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#020a14]/90 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={selected.titulo[locale]}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="relative max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-700/70 bg-[#071426] shadow-2xl">
            <button
              ref={closeButtonRef}
              type="button"
              onClick={close}
              aria-label={copy.close}
              className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-600 bg-[#04101f]/85 text-slate-100 transition hover:border-cyan-400 hover:text-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <X size={18} />
            </button>

            <div className="relative bg-[#04101f]">
              <Image
                src={selected.src}
                alt={selected.alt[locale]}
                width={1200}
                height={800}
                unoptimized
                className="mx-auto max-h-[64vh] w-full object-contain"
              />
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={copy.prev}
                className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-600 bg-[#04101f]/75 text-slate-100 transition hover:border-cyan-400 hover:text-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={copy.next}
                className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-600 bg-[#04101f]/75 text-slate-100 transition hover:border-cyan-400 hover:text-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-3xl">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-medium text-cyan-200">
                    {GALERIA_CATEGORIA_LABELS[selected.categoria][locale]}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                    <MapPin size={11} className="text-cyan-300" /> {copy.location}: {selected.lugar}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-50">{selected.titulo[locale]}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{selected.descripcion[locale]}</p>
              </div>
              <span className="shrink-0 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300">
                {copy.counter(selectedIndex + 1, items.length)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
