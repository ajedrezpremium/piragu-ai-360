"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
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

export default function HomePage() {
  const { settings } = useSettings();
  const t = COPY[settings.locale];
  const [profile, setProfile] = useState<ProfileId>("deportista");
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
      <section className="hero-cover relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-ocean-gradient" />
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(ellipse 80% 60% at 70% 40%, rgba(0,212,255,0.25), transparent 60%), radial-gradient(ellipse 50% 40% at 20% 80%, rgba(0,100,180,0.2), transparent 60%)" }} />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-electric/50 to-transparent" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-electric/30 bg-cyan-electric/10 px-3 py-1 text-xs text-cyan-electric mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-electric animate-pulse" />
              {t.badge}
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">PIRAGU <span className="text-cyan-electric">AI</span> 360</h1>
            <p className="mt-5 max-w-xl text-lg text-white/75 leading-relaxed">
              {t.heroDesc}<span className="text-white">Federación Galega de Piragüismo</span>{t.heroDesc2}<span className="text-white">Business Factory Sport</span>{t.heroDesc3}
            </p>
            <div className="mt-8">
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
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <Link href={selectedProfileMeta.href} className="inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-5 py-3 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition shadow-glow">
                  {t.enterAsBtn} {selectedProfile.label}
                  <ArrowRight size={16} />
                </Link>
                <p className="text-sm text-white/50">{selectedProfile.note}</p>
              </div>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[kpis.clubesFederados, kpis.licenciasActivas, kpis.embarcacionesEnAgua, kpis.reservasHoy].map((v, i) => (
                <div key={t.stats[i]}>
                  <div className="text-2xl font-bold text-white">{v}</div>
                  <div className="text-[11px] text-white/50 leading-tight mt-0.5">{t.stats[i]}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="rounded-2xl border border-white/10 bg-ocean-800/60 backdrop-blur-sm p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2"><Waves className="text-cyan-electric" size={18} /><h2 className="font-semibold text-white">{t.live}</h2></div>
                  <p className="text-xs text-white/45 mt-1">{t.liveSub}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />{t.liveTag}</span>
              </div>
              <div className="space-y-2.5">
                {riosEstado.map((r) => (
                  <div key={r.nombre} className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5 hover:bg-white/[0.06] transition">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2"><span className="font-medium text-sm text-white truncate">{r.nombre}</span><StatusPill estado={r.estado} /></div>
                      <div className="flex items-center gap-1 text-[11px] text-white/45 mt-0.5"><MapPin size={10} /><span>{r.zona}</span><span className="text-white/20">·</span><span>{r.oleaje}</span></div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-white/70 shrink-0">
                      <span className="inline-flex items-center gap-1"><Wind size={13} className="text-cyan-electric/70" />{r.viento} <span className="text-white/40">km/h</span></span>
                      <span className="inline-flex items-center gap-1"><Thermometer size={13} className="text-cyan-electric/70" />{r.tempAgua}<span className="text-white/40">°C</span></span>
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
                    <ArrowRight size={16} className="text-white/20 group-hover:text-cyan-electric group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/40 mb-2">{tm.tag}</p>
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
                      <ArrowRight size={17} className="text-white/25 transition-all group-hover:translate-x-1 group-hover:text-cyan-electric" />
                    </div>
                    <h3 className="text-lg font-semibold leading-snug text-white">{card.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-white/60">{card.desc}</p>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                      <span className="text-[11px] text-white/45">{card.meta}</span>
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
