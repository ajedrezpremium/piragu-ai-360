"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Activity, Landmark, Shield, ShieldCheck, Wrench, Compass, ArrowRight, Wind, Thermometer, AlertTriangle, Waves, MapPin, ChevronRight, User, Users, Ship, Building2, BookOpen, Images } from "lucide-react";
import { riosEstado, kpis } from "@/lib/data/mock";
import { DIRECTORIO_STATS } from "@/lib/data/directorio";
import { GALERIA } from "@/lib/data/galeria";
import { BALIZAS_INICIALES, ZONAS_PELIGROSAS } from "@/lib/data/balizas";
import { cn } from "@/lib/utils";
import { useSettings, type Locale } from "@/components/SettingsProvider";

const COPY = {
  gl: {
    badge: "Plataforma axéntica · v3.0",
    heroDesc: "A plataforma oficial de innovación para a ",
    heroDesc2: " e ",
    heroDesc3: ". Cinco módulos estratéxicos, un axente intelixente. Todo en galego, español e inglés.",
    enterAs: "Entra como",
    enterAsBtn: "Entrar como",
    stats: ["Clubs federados", "Licenzas activas", "Embarcacións na auga", "Reservas hoxe"],
    live: "Estado orientativo · Rías de Galicia",
    liveSub: "Datos orientativos · IPS real en /seguridad",
    liveTag: "DEMO",
    alertTitle: "Alerta Costa da Morte:",
    alertText: "vento 28 km/h e ondada 1.4 m. Recoméndase non saír ao mar. Consulta MeteoGalicia.",
    modulesKicker: "Business Factory Sport",
    modulesTitle: "5 módulos estratéxicos",
    modulesDesc: "Unha solución integral para os desafíos reais do piragüismo galego: rendemento, xestión, seguridade, material e turismo.",
    seeDashboard: "Ver panel unificado",
    agentKicker: "Axente axéntico",
    agentTitle: "Un cerebro, cinco especialistas. ",
    agentDesc: "O orquestrador detecta a túa intención e conéctate co subaxente axeitado: rendemento, xestión de club, seguridade, inventario ou turismo. Responde en galego, español ou inglés. Motor LLM con fallback gratuíto (Groq → OpenRouter → Gemini → Grok).",
    v2Kicker: "Novidades V3.0",
    v2Title: "Seguridade real na auga, reservas e app instalable",
    v2Desc: "IPS con meteoroloxía real (Open-Meteo), check-in/out e SOS persistidos, reservas reais e PWA offline, xunto co directorio, a galería e as balizas GPS.",
    v2Cards: [
      { tag: "Directorio", title: "Organismos, clubs e escolas", desc: "Fichas de Galicia, España e internacional con busca, filtros, web e contacto.", cta: "Explorar directorio" },
      { tag: "Galería", title: "Galería visual do piragüismo", desc: "Ilustracións das rías, embalses, ríos, clubs e competicións con visor accesible.", cta: "Abrir galería" },
      { tag: "IPS + Balizas GPS", title: "Seguridade real e zonas perigosas", desc: "IPS con meteoroloxía real, check-in/out, SOS e seguimento de balizas con avisos de proximidade.", cta: "Ver seguridade" },
    ],
    agentAlways: "Sempre dispoñible na esquina ↘",
    agentAsk: "Pulsa o botón flotante para falar co axente agora mesmo.",
    profiles: [
      { id: "deportista", label: "Deportista / Adestrador", note: "Mide a túa palada e mellora o teu rendemento." },
      { id: "club", label: "Club / Directiva", note: "Xestiona licenzas, cotas e comunicación." },
      { id: "turista", label: "Turista Náutico", note: "Descubre rutas seguras ou reserva un curso para practicar todo o ano." },
      { id: "federacion", label: "Federación", note: "Visión global operativa e KPIs en tempo real." },
    ],
    modules: [
      { tag: "Desafío BFSport 1", title: "Análise técnica do rendemento", desc: "Vídeo/GPX, métricas de palada, cadencia, simetría e feedback IA accionable." },
      { tag: "Desafío BFSport 2", title: "Xestión dixital de entidades náuticas", desc: "Licenzas, cotas, calendario de regatas e xerador de comunicados e actas." },
      { tag: "Desafío BFSport 3", title: "Seguridade e control na auga", desc: "Control de saídas en tempo real, alertas meteorolóxicas e protocolo SOS." },
      { tag: "Desafío BFSport 4", title: "Inventario e xestión do material", desc: "Catálogo de flota, estados, ficha QR por embarcación e historial de incidencias." },
      { tag: "Desafío BFSport 5", title: "Acceso á práctica e turismo náutico", desc: "Oferta actualizada de clubs, escolas e operadores con reserva rápida para visitantes e práctica regular para residentes." },
    ],
  },
  es: {
    badge: "Plataforma agéntica · v3.0",
    heroDesc: "La plataforma oficial de innovación para la ",
    heroDesc2: " y ",
    heroDesc3: ". Cinco módulos estratégicos, un agente inteligente. Todo en gallego, español e inglés.",
    enterAs: "Entra como",
    enterAsBtn: "Entrar como",
    stats: ["Clubes federados", "Licencias activas", "Embarcaciones en agua", "Reservas hoy"],
    live: "Estado orientativo · Rías de Galicia",
    liveSub: "Datos orientativos · IPS real en /seguridad",
    liveTag: "DEMO",
    alertTitle: "Alerta Costa da Morte:",
    alertText: "viento 28 km/h y oleaje 1.4 m. Se recomienda no salir al mar. Consulta MeteoGalicia.",
    modulesKicker: "Business Factory Sport",
    modulesTitle: "5 módulos estratégicos",
    modulesDesc: "Una solución integral para los desafíos reales del piragüismo gallego: rendimiento, gestión, seguridad, material y turismo.",
    seeDashboard: "Ver panel unificado",
    agentKicker: "Agente agéntico",
    agentTitle: "Un cerebro, cinco especialistas. ",
    agentDesc: "El orquestador detecta tu intención y te conecta con el subagente adecuado: rendimiento, gestión de club, seguridad, inventario o turismo. Responde en gallego, español o inglés. Motor LLM con fallback gratuito (Groq → OpenRouter → Gemini → Grok).",
    v2Kicker: "Novedades V3.0",
    v2Title: "Seguridad real en el agua, reservas y app instalable",
    v2Desc: "IPS con meteorología real (Open-Meteo), check-in/out y SOS persistidos, reservas reales y PWA offline, junto con el directorio, la galería y las balizas GPS.",
    v2Cards: [
      { tag: "Directorio", title: "Organismos, clubes y escuelas", desc: "Fichas de Galicia, España e internacional con búsqueda, filtros, web y contacto.", cta: "Explorar directorio" },
      { tag: "Galería", title: "Galería visual del piragüismo", desc: "Ilustraciones de las rías, embalses, ríos, clubes y competiciones con visor accesible.", cta: "Abrir galería" },
      { tag: "IPS + Balizas GPS", title: "Seguridad real y zonas peligrosas", desc: "IPS con meteorología real, check-in/out, SOS y seguimiento de balizas con avisos de proximidad.", cta: "Ver seguridad" },
    ],
    agentAlways: "Siempre disponible en la esquina ↘",
    agentAsk: "Pulsa el botón flotante para hablar con el agente ahora mismo.",
    profiles: [
      { id: "deportista", label: "Deportista / Entrenador", note: "Mide tu palada y mejora tu rendimiento." },
      { id: "club", label: "Club / Directiva", note: "Gestiona licencias, cuotas y comunicación." },
      { id: "turista", label: "Turista Náutico", note: "Descubre rutas seguras o reserva un curso para practicar todo el año." },
      { id: "federacion", label: "Federación", note: "Visión global operativa y KPIs en tiempo real." },
    ],
    modules: [
      { tag: "Desafío BFSport 1", title: "Análisis técnico del rendimiento", desc: "Vídeo/GPX, métricas de palada, cadencia, simetría y feedback IA accionable." },
      { tag: "Desafío BFSport 2", title: "Gestión digital de entidades náuticas", desc: "Licencias, cuotas, calendario de regatas y generador de comunicados y actas." },
      { tag: "Desafío BFSport 3", title: "Seguridad y control en el agua", desc: "Control de salidas en tiempo real, alertas meteorológicas y protocolo SOS." },
      { tag: "Desafío BFSport 4", title: "Inventario y gestión del material", desc: "Catálogo de flota, estados, ficha QR por embarcación e historial de incidencias." },
      { tag: "Desafío BFSport 5", title: "Acceso a la práctica y turismo náutico", desc: "Oferta actualizada de clubes, escuelas y operadores con reserva rápida para visitantes y práctica regular para residentes." },
    ],
  },
  en: {
    badge: "Agentic platform · v3.0",
    heroDesc: "The official innovation platform for the ",
    heroDesc2: " and ",
    heroDesc3: ". Five strategic modules, one intelligent agent. Available in Galician, Spanish and English.",
    enterAs: "Enter as",
    enterAsBtn: "Enter as",
    stats: ["Federated clubs", "Active licenses", "Boats on water", "Bookings today"],
    live: "Indicative status · Galician Rias",
    liveSub: "Indicative data · Live IPS at /seguridad",
    liveTag: "DEMO",
    alertTitle: "Costa da Morte alert:",
    alertText: "wind 28 km/h and 1.4 m waves. Going out to sea is not recommended. Check MeteoGalicia.",
    modulesKicker: "Business Factory Sport",
    modulesTitle: "5 strategic modules",
    modulesDesc: "An end-to-end solution for real challenges in Galician canoeing: performance, management, safety, equipment and tourism.",
    seeDashboard: "View unified dashboard",
    agentKicker: "Agentic assistant",
    agentTitle: "One brain, five specialists. ",
    agentDesc: "The orchestrator detects your intent and connects you to the right sub-agent: performance, club ops, safety, inventory or tourism. Responds in Galician, Spanish or English. LLM engine with free fallback (Groq → OpenRouter → Gemini → Grok).",
    v2Kicker: "What's new in V3.0",
    v2Title: "Real water safety, bookings and an installable app",
    v2Desc: "IPS with real weather (Open-Meteo), persisted check-in/out and SOS, real bookings and an offline PWA, alongside the directory, gallery and GPS beacons.",
    v2Cards: [
      { tag: "Directory", title: "Organisations, clubs and schools", desc: "Profiles from Galicia, Spain and worldwide with search, filters, website and contact details.", cta: "Explore directory" },
      { tag: "Gallery", title: "Canoeing visual gallery", desc: "Illustrations of estuaries, reservoirs, rivers, clubs and competitions with an accessible viewer.", cta: "Open gallery" },
      { tag: "IPS + GPS beacons", title: "Real safety and hazard zones", desc: "IPS with real weather, check-in/out, SOS and beacon tracking with proximity alerts.", cta: "View safety" },
    ],
    agentAlways: "Always available in the corner ↘",
    agentAsk: "Press the floating button to talk to the agent right now.",
    profiles: [
      { id: "deportista", label: "Athlete / Coach", note: "Measure your stroke and improve performance." },
      { id: "club", label: "Club / Board", note: "Manage licenses, fees and communications." },
      { id: "turista", label: "Nautical Tourist", note: "Discover safe routes or book a course to paddle all year round." },
      { id: "federacion", label: "Federation", note: "Global operational view and real-time KPIs." },
    ],
    modules: [
      { tag: "BFSport Challenge 1", title: "Performance technical analysis", desc: "Video/GPX, stroke metrics, cadence, symmetry and actionable AI feedback." },
      { tag: "BFSport Challenge 2", title: "Digital club management", desc: "Licenses, fees, regatta calendar and quick announcements/minutes generator." },
      { tag: "BFSport Challenge 3", title: "Water safety and control", desc: "Real-time outing control, weather alerts and SOS protocol." },
      { tag: "BFSport Challenge 4", title: "Equipment inventory management", desc: "Fleet catalog, states, QR sheet per boat and incident history." },
      { tag: "BFSport Challenge 5", title: "Access to practice and nautical tourism", desc: "Updated offer from clubs, schools and operators with quick booking for visitors and regular practice for residents." },
    ],
  },
} as const;

const moduleMeta = [
  { href: "/rendimiento", icon: Activity, color: "from-cyan-electric/20 to-transparent", accent: "text-cyan-electric" },
  { href: "/clubes", icon: Landmark, color: "from-blue-400/20 to-transparent", accent: "text-blue-300" },
  { href: "/seguridad", icon: Shield, color: "from-emerald-400/20 to-transparent", accent: "text-emerald-300" },
  { href: "/inventario", icon: Wrench, color: "from-amber-400/20 to-transparent", accent: "text-amber-300" },
  { href: "/turismo", icon: Compass, color: "from-rose-400/20 to-transparent", accent: "text-rose-300" },
];

const profileMeta = [
  { id: "deportista", icon: User, href: "/rendimiento" },
  { id: "club", icon: Users, href: "/clubes" },
  { id: "turista", icon: Ship, href: "/turismo" },
  { id: "federacion", icon: Building2, href: "/dashboard" },
] as const;

type ProfileId = (typeof profileMeta)[number]["id"];

const V2_META: Record<Locale, { directory: (total: number, galicia: number) => string; gallery: (total: number) => string; beacons: (beacons: number, zones: number) => string }> = {
  gl: {
    directory: (total, galicia) => `${total} entidades · ${galicia} en Galicia`,
    gallery: (total) => `${total} ilustracións · 6 categorías`,
    beacons: (beacons, zones) => `${beacons} balizas · ${zones} zonas perigosas`,
  },
  es: {
    directory: (total, galicia) => `${total} entidades · ${galicia} en Galicia`,
    gallery: (total) => `${total} ilustraciones · 6 categorías`,
    beacons: (beacons, zones) => `${beacons} balizas · ${zones} zonas peligrosas`,
  },
  en: {
    directory: (total, galicia) => `${total} entities · ${galicia} in Galicia`,
    gallery: (total) => `${total} illustrations · 6 categories`,
    beacons: (beacons, zones) => `${beacons} beacons · ${zones} hazard zones`,
  },
};



const HERO_SLIDES = [
  {
    src: "/hero/hero-1.jpg",
    position: "center 30%",
    alt: { es: "Piragüista en sprint llegando a meta", gl: "Piragüista en sprint chegando á meta", en: "Canoe sprinter reaching the finish line" },
    label: { es: "Alto rendimiento", gl: "Alto rendemento", en: "High performance" },
  },
  {
    src: "/hero/hero-2.jpg",
    position: "center 20%",
    alt: { es: "Equipo en el podio con medallas y banderas", gl: "Equipo no podio con medallas e bandeiras", en: "Team on the podium with medals and flags" },
    label: { es: "Competición", gl: "Competición", en: "Competition" },
  },
  {
    src: "/hero/hero-3.jpg",
    position: "center 25%",
    alt: { es: "Competición escolar y juvenil de piragüismo", gl: "Competición escolar e xuvenil de piragüismo", en: "School and youth canoeing competition" },
    label: { es: "Base y cantera", gl: "Base e canteira", en: "Youth & grassroots" },
  },
  {
    src: "/hero/hero-4.jpg",
    position: "center 25%",
    alt: { es: "Mujeres practicando piragüismo", gl: "Mulleres practicando piragüismo", en: "Women paddling" },
    label: { es: "Ellas también", gl: "Elas tamén", en: "Women in paddling" },
  },
  {
    src: "/hero/hero-5.jpg",
    position: "center 45%",
    alt: { es: "Paseo en piragua por el río en plena naturaleza", gl: "Paseo en piragua polo río en plena natureza", en: "River paddle in nature" },
    label: { es: "Turismo y naturaleza", gl: "Turismo e natureza", en: "Tourism & nature" },
  },
] as const;
export default function HomePage() {
  const { settings } = useSettings();
  const t = COPY[settings.locale];
  const [profile, setProfile] = useState<ProfileId>("deportista");
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const id = window.setInterval(() => setSlide((n) => (n + 1) % HERO_SLIDES.length), 4200);
    return () => window.clearInterval(id);
  }, [paused]);
  const selectedProfileMeta = profileMeta.find((p) => p.id === profile)!;
  const selectedProfile = t.profiles.find((p) => p.id === profile)!;

  const v2Meta = V2_META[settings.locale];
  const v2Cards = [
    {
      href: "/directorio",
      icon: BookOpen,
      image: "/galeria/rias-baixas.svg",
      imageAlt: settings.locale === "en" ? "Ría de Arousa illustration" : settings.locale === "gl" ? "Ilustración da Ría de Arousa" : "Ilustración de la Ría de Arousa",
      meta: v2Meta.directory(DIRECTORIO_STATS.total, DIRECTORIO_STATS.galicia),
      accent: "text-cyan-electric",
      ...t.v2Cards[0],
    },
    {
      href: "/galeria",
      icon: Images,
      image: "/galeria/regata.svg",
      imageAlt: settings.locale === "en" ? "Sprint regatta illustration" : settings.locale === "gl" ? "Ilustración dunha regata de velocidade" : "Ilustración de una regata de velocidad",
      meta: v2Meta.gallery(GALERIA.length),
      accent: "text-rose-300",
      ...t.v2Cards[1],
    },
    {
      href: "/seguridad",
      icon: ShieldCheck,
      image: "/galeria/balizas-gps.svg",
      imageAlt: settings.locale === "en" ? "GPS beacons map illustration" : settings.locale === "gl" ? "Ilustración do mapa de balizas GPS" : "Ilustración del mapa de balizas GPS",
      meta: v2Meta.beacons(BALIZAS_INICIALES.length, ZONAS_PELIGROSAS.length),
      accent: "text-emerald-300",
      ...t.v2Cards[2],
    },
  ];

  return (
    <div className="bg-ocean-900">
      <section className="relative overflow-hidden border-b border-white/10 bg-ocean-950" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="relative h-[72svh] min-h-[540px] max-h-[860px] w-full">
          {HERO_SLIDES.map((item, i) => (
            <div
              key={item.src}
              className={cn("absolute inset-0 transition-opacity duration-1000", i === slide ? "opacity-100" : "opacity-0")}
              aria-hidden={i !== slide}
            >
              <Image
                src={item.src}
                alt={item.alt[settings.locale]}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover"
                style={{ objectPosition: item.position }}
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-[#04101f]/88 via-[#04101f]/55 to-[#04101f]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#04101f] via-[#04101f]/10 to-[#04101f]/35" />

          <div className="absolute left-0 right-0 top-0 z-10">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-white/5 backdrop-blur-sm">
                  <span className="text-[10px] font-black tracking-[0.08em] text-white">FGP</span>
                </div>
                <div className="leading-none">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/70">Federación Galega</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.24em] text-white/45">de Piragüismo</p>
                </div>
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                <span className="mr-2 text-[10px] uppercase tracking-[0.2em] text-white/40">Con el apoyo de</span>
                {["Xunta de Galicia", "Deporte Galego", "BFSport"].map((name) => (
                  <span key={name} className="rounded-full border border-white/20 bg-white/[0.04] px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-white/55 backdrop-blur-sm">
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-12 pt-28 sm:px-6 sm:pb-14">
            <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-cyan-electric/30 bg-[#04101f]/35 px-3 py-1 text-[11px] tracking-[0.18em] text-cyan-electric backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-electric animate-pulse" />
              PIRAGU AI 360
            </p>
            <h1 className="max-w-4xl text-5xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl">
              PIRAGU <span className="text-cyan-electric">AI</span> 360
            </h1>
            <p className="mt-4 max-w-xl text-base text-white/80 sm:text-lg">
              {settings.locale === "en"
                ? "The digital platform for Galician canoeing."
                : settings.locale === "gl"
                  ? "A plataforma dixital do piragüismo galego."
                  : "La plataforma digital del piragüismo gallego."}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link href={selectedProfileMeta.href} className="inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-6 py-3 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition shadow-glow">
                {t.enterAsBtn} {selectedProfile.label}
                <ArrowRight size={16} />
              </Link>
              <Link href="/seguridad" className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/10 transition">
                <ShieldCheck size={16} className="text-emerald-300" />
                {settings.locale === "en" ? "Water safety" : settings.locale === "gl" ? "Seguridade na auga" : "Seguridad en el agua"}
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((item, i) => (
                  <button
                    key={item.src}
                    type="button"
                    aria-label={item.alt[settings.locale]}
                    aria-current={i === slide}
                    onClick={() => setSlide(i)}
                    className={cn("h-1.5 rounded-full transition-all", i === slide ? "w-10 bg-cyan-electric" : "w-5 bg-white/35 hover:bg-white/60")}
                  />
                ))}
                <span className="ml-3 text-xs text-white/60">{HERO_SLIDES[slide].label[settings.locale]}</span>
              </div>
              <div className="flex gap-2 sm:hidden">
                {["FEGAPI", "Xunta", "BFSport"].map((name) => (
                  <span key={name} className="rounded-full border border-white/20 bg-white/[0.04] px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-white/50">
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-ocean-950/60">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/50 mb-3">{t.enterAs}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {profileMeta.map((p, idx) => {
                const Icon = p.icon;
                const active = p.id === profile;
                const label = t.profiles[idx].label;
                return (
                  <button key={p.id} onClick={() => setProfile(p.id)} className={cn("flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition", active ? "border-cyan-electric/50 bg-cyan-electric/10 text-white shadow-glow" : "border-white/10 bg-white/5 text-white/70 hover:border-white/25 hover:bg-white/8")}>
                    <Icon size={18} className={active ? "text-cyan-electric" : "text-white/60"} />
                    <span className="text-xs font-medium leading-tight">{label}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-sm text-white/50">{selectedProfile.note}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
            {[kpis.clubesFederados, kpis.licenciasActivas, kpis.embarcacionesEnAgua, kpis.reservasHoy].map((v, i) => (
              <div key={t.stats[i]} className="rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3">
                <div className="text-2xl font-bold text-white">{v}</div>
                <div className="text-[11px] text-white/50 leading-tight mt-0.5">{t.stats[i]}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-ocean-900/70">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-cyan-electric mb-1">{settings.locale === "en" ? "Official context" : settings.locale === "gl" ? "Contexto oficial" : "Contexto oficial"}</p>
              <p className="text-sm text-white/55">{settings.locale === "en" ? "Real figures of Spanish canoeing (verifiable sources)." : settings.locale === "gl" ? "Cifras reais do piragüismo en España (fontes verificables)." : "Cifras reales del piragüismo en España (fuentes verificables)."}</p>
            </div>
            <p className="text-[10px] text-white/35">Fuente: CSD / FEGAPI / RFEP (2024-2025)</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { value: "52.311", label: settings.locale === "en" ? "federative licenses in Spain (2025)" : settings.locale === "gl" ? "licenzas federativas en España (2025)" : "licencias federativas en España (2025)", source: "CSD" },
              { value: "4.548", label: settings.locale === "en" ? "licenses in Galicia (2025, +8.34%)" : settings.locale === "gl" ? "licenzas en Galicia (2025, +8,34%)" : "licencias en Galicia (2025, +8,34%)", source: "FEGAPI" },
              { value: "320", label: settings.locale === "en" ? "federated clubs in Spain (2024)" : settings.locale === "gl" ? "clubs federados en España (2024)" : "clubes federados en España (2024)", source: "CSD" },
              { value: "27k+", label: settings.locale === "en" ? "official digital community (IG+TikTok RFEP)" : settings.locale === "gl" ? "comunidade dixital oficial (IG+TikTok RFEP)" : "comunidad digital oficial (IG+TikTok RFEP)", source: "RFEP" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="text-2xl font-bold text-white">{item.value}</div>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-white/35">{item.source}</span>
                </div>
                <div className="mt-1 text-[11px] leading-tight text-white/55">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-ocean-900">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="rounded-2xl border border-white/10 bg-ocean-800/60 backdrop-blur-sm p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2"><Waves className="text-cyan-electric" size={18} /><h2 className="font-semibold text-white">{t.live}</h2></div>
                <p className="text-xs text-white/55 mt-1">{t.liveSub}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />{t.liveTag}</span>
            </div>
            <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-4">
              {riosEstado.map((r) => (
                <div key={r.nombre} className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5 hover:bg-white/[0.06] transition">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2"><span className="font-medium text-sm text-white truncate">{r.nombre}</span><StatusPill estado={r.estado} /></div>
                    <div className="flex items-center gap-1 text-[11px] text-white/55 mt-0.5"><MapPin size={10} /><span>{r.zona}</span><span className="text-white/55">|</span><span>{r.oleaje}</span></div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-white/70 shrink-0">
                    <span className="inline-flex items-center gap-1"><Wind size={13} className="text-cyan-electric/70" />{r.viento} <span className="text-white/55">km/h</span></span>
                    <span className="inline-flex items-center gap-1"><Thermometer size={13} className="text-cyan-electric/70" />{r.tempAgua}<span className="text-white/55">C</span></span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-rescue/30 bg-rescue/10 px-3 py-2.5 text-xs text-orange-200">
              <AlertTriangle size={14} className="mt-0.5 shrink-0 text-rescue" />
              <p><span className="font-semibold text-rescue">{t.alertTitle}</span> {t.alertText}</p>
            </div>
          </div>
        </div>
      </section>

<section className="border-b border-white/10 bg-ocean-950/50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="mb-8 max-w-3xl">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{settings.locale === "en" ? "What the federation asks for + what we add" : settings.locale === "gl" ? "O que pide a federación + o que aportamos" : "Lo que pide la federación + lo que aportamos"}</p>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              {settings.locale === "en" ? "5 modules requested. A 360 platform delivered." : settings.locale === "gl" ? "5 módulos pedidos. Unha plataforma 360 entregada." : "5 módulos pedidos. Una plataforma 360 entregada."}
            </h2>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
                <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                {settings.locale === "en" ? "Federation request" : settings.locale === "gl" ? "Pide a federación" : "Pide la federación"}
              </div>
              <p className="text-sm text-white/55 mb-5">{settings.locale === "en" ? "The 5 BFSport strategic challenges, solved in one product." : settings.locale === "gl" ? "Os 5 desafíos estratéxicos BFSport, resoltos nun só produto." : "Los 5 retos estratégicos BFSport, resueltos en un solo producto."}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { n: "1", icon: Activity, label: settings.locale === "en" ? "Performance" : "Rendimiento", sub: settings.locale === "en" ? "stroke analysis" : settings.locale === "gl" ? "análise de palada" : "análisis de palada" },
                  { n: "2", icon: Landmark, label: settings.locale === "en" ? "Club management" : settings.locale === "gl" ? "Xestión de clubs" : "Gestión de clubs", sub: settings.locale === "en" ? "licenses & fees" : settings.locale === "gl" ? "licenzas e cotas" : "licencias y cuotas" },
                  { n: "3", icon: Shield, label: settings.locale === "en" ? "Water safety" : settings.locale === "gl" ? "Seguridade na auga" : "Seguridad en el agua", sub: settings.locale === "en" ? "control & SOS" : "control y SOS" },
                  { n: "4", icon: Wrench, label: settings.locale === "en" ? "Equipment" : settings.locale === "gl" ? "Material" : "Material", sub: settings.locale === "en" ? "fleet & QR" : "flota y QR" },
                  { n: "5", icon: Compass, label: settings.locale === "en" ? "Tourism" : "Turismo", sub: settings.locale === "en" ? "booking & access" : settings.locale === "gl" ? "reserva e acceso" : "reserva y acceso" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.n} className={cn("flex items-center gap-3 rounded-xl border border-white/8 bg-ocean-900/50 px-3 py-3", item.n === "5" && "sm:col-span-2") }>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-electric/10 text-cyan-electric ring-1 ring-cyan-electric/20">
                        <Icon size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white"><span className="mr-1.5 text-cyan-electric/80">{item.n}.</span>{item.label}</p>
                        <p className="text-[11px] text-white/45">{item.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="hidden lg:flex items-center justify-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-cyan-electric/30 bg-cyan-electric/10 text-sm font-black text-cyan-electric shadow-glow">+</div>
            </div>

            <div className="rounded-2xl border border-cyan-electric/20 bg-cyan-electric/[0.05] p-6">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-electric/30 bg-cyan-electric/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-electric">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-electric" />
                {settings.locale === "en" ? "Our innovation" : settings.locale === "gl" ? "A nosa innovación" : "Nuestra innovación"}
              </div>
              <p className="text-sm text-white/60 mb-5">{settings.locale === "en" ? "Beyond the brief: real tools that make the platform useful from day one." : settings.locale === "gl" ? "Máis aló do encargo: ferramentas reais que fan útil a plataforma desde o primeiro día." : "Más allá del encargo: herramientas reales que hacen útil la plataforma desde el primer día."}</p>
              <div className="space-y-3">
                {[
                  { icon: ShieldCheck, title: settings.locale === "en" ? "GPS beacons & live IPS" : settings.locale === "gl" ? "Balizas GPS e IPS real" : "Balizas GPS e IPS real", desc: settings.locale === "en" ? "Real weather, official alerts and hazard zones on the map." : settings.locale === "gl" ? "Meteo real, avisos oficiais e zonas perigosas no mapa." : "Meteo real, avisos oficiales y zonas peligrosas en el mapa." },
                  { icon: BookOpen, title: settings.locale === "en" ? "Directory" : "Directorio", desc: settings.locale === "en" ? "Clubs, schools and organisations, searchable and actionable." : settings.locale === "gl" ? "Clubs, escolas e organismos, buscables e accionables." : "Clubes, escuelas y organismos, buscables y accionables." },
                  { icon: Images, title: settings.locale === "en" ? "Visual gallery + PWA" : settings.locale === "gl" ? "Galería visual + PWA" : "Galería visual + PWA", desc: settings.locale === "en" ? "Installable app, offline mode and visual discovery." : settings.locale === "gl" ? "App instalable, modo offline e descubrimento visual." : "App instalable, modo offline y descubrimiento visual." },
                  { icon: Waves, title: settings.locale === "en" ? "AI agent that knows canoeing" : settings.locale === "gl" ? "Axente IA que sabe de piragüismo" : "Agente IA que sabe de piragüismo", desc: settings.locale === "en" ? "Answers about safety, technique, routes, clubs and rules." : settings.locale === "gl" ? "Responde sobre seguridade, técnica, rutas, clubs e normativa." : "Responde sobre seguridad, técnica, rutas, clubes y normativa." },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3 rounded-xl border border-white/8 bg-[#04101f]/40 px-3 py-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-cyan-electric ring-1 ring-white/10">
                        <Icon size={17} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{item.title}</p>
                        <p className="text-[11px] leading-relaxed text-white/50">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{t.modulesKicker}</p>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">{t.modulesTitle}</h2>
            <p className="mt-3 max-w-2xl text-white/60">{t.modulesDesc}</p>
          </div>
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-cyan-electric hover:text-cyan-glow transition self-start">{t.seeDashboard} <ChevronRight size={16} /></Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {moduleMeta.map((m, i) => {
            const Icon = m.icon;
            const tm = t.modules[i];
            return (
              <Link key={m.href} href={m.href} className="group relative flex flex-col rounded-2xl border border-white/10 bg-ocean-800/40 p-5 hover:border-cyan-electric/40 hover:bg-ocean-800/70 transition-all duration-300">
                <div className={cn("absolute inset-0 rounded-2xl bg-gradient-to-b opacity-0 group-hover:opacity-100 transition", m.color)} />
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className={cn("inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10", m.accent)}><Icon size={20} /></div>
                    <ArrowRight size={16} className="text-white/55 group-hover:text-cyan-electric group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/55 mb-2">{tm.tag}</p>
                  <h3 className="font-semibold text-white leading-snug mb-2">{tm.title}</h3>
                  <p className="text-sm text-white/55 leading-relaxed">{tm.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-white/10 bg-ocean-950/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-8 max-w-2xl">
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-cyan-electric">{t.v2Kicker}</p>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">{t.v2Title}</h2>
            <p className="mt-3 text-white/60">{t.v2Desc}</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {v2Cards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-ocean-800/40 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-electric/40 hover:bg-ocean-800/70"
                >
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Image
                      src={card.image}
                      alt={card.imageAlt}
                      width={1200}
                      height={800}
                      unoptimized
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#04101f]/70 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-[#04101f]/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-100 backdrop-blur-sm">
                      {card.tag}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <span className={cn("inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10", card.accent)}>
                        <Icon size={19} />
                      </span>
                      <ArrowRight size={17} className="text-white/55 transition-all group-hover:translate-x-1 group-hover:text-cyan-electric" />
                    </div>
                    <h3 className="text-lg font-semibold leading-snug text-white">{card.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-white/60">{card.desc}</p>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                      <span className="text-[11px] text-white/55">{card.meta}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-electric">
                        {card.cta} <ChevronRight size={13} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-ocean-950/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 flex flex-col lg:flex-row items-center gap-8">
          <div className="flex-1">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{t.agentKicker}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">{t.agentTitle}<span className="text-cyan-electric">PIRAGU AI.</span></h2>
            <p className="mt-3 text-white/65 max-w-2xl leading-relaxed">{t.agentDesc}</p>
            <div className="mt-5 flex flex-wrap gap-2">{["🛶 Orquestador", "📈 Biomecánica", "🏛️ Club Ops", "🛟 Safety Guardian", "🔧 Fleet Manager", "🧭 Tourism", "📡 Balizas GPS", "🗺️ Directorio", "🖼️ Galería"].map((tag) => (<span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">{tag}</span>))}</div>
          </div>
          <div className="shrink-0 text-center lg:text-right">
            <div className="inline-flex flex-col items-center gap-3 rounded-2xl border border-cyan-electric/20 bg-cyan-electric/5 p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-electric text-ocean-950 shadow-glow"><Waves size={28} /></div>
              <div><p className="font-semibold text-white">PIRAGU AI</p><p className="text-xs text-white/50">{t.agentAlways}</p></div>
              <p className="text-[11px] text-cyan-electric/80 max-w-[200px]">{t.agentAsk}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatusPill({ estado }: { estado: "óptimo" | "precaución" | "alerta" }) {
  const styles = { "óptimo": "bg-emerald-400/10 text-emerald-300 border-emerald-400/20", "precaución": "bg-amber-400/10 text-amber-300 border-amber-400/20", "alerta": "bg-rescue/10 text-orange-300 border-rescue/30" } as const;
  return <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize", styles[estado])}>{estado}</span>;
}
