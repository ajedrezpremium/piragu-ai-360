"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Anchor,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Compass,
  Globe,
  GraduationCap,
  Info,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  Repeat,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Tent,
  Ticket,
  Trash2,
  Users,
  Waves,
  X,
} from "lucide-react";
import { IpsBoard } from "@/components/IpsBoard";
import { cn } from "@/lib/utils";
import { useSettings, type Locale } from "@/components/SettingsProvider";
import {
  CATEGORIAS_OFERTA,
  ETIQUETAS_OFERTA,
  NIVELES_OFERTA,
  OFERTA_TURISTICA,
  OPERADORES,
  SEGMENTOS_OFERTA,
  TURISMO_STATS,
  ZONAS_TURISMO,
  getOperador,
  type CategoriaOferta,
  type Localizado,
  type NivelOferta,
  type OfertaTuristica,
  type OperadorTurismo,
  type SegmentoOferta,
  type UnidadPrecio,
} from "@/lib/data/turismo";

const COPY = {
  gl: {
    kicker: "Módulo 5 · V2.0 · Acceso á práctica",
    title: "Acceso á práctica e turismo náutico",
    desc: "Oferta actualizada de clubs, escolas e operadores con reserva rápida: actividades puntuais para visitantes e programas de práctica regular para residentes.",
    updated: "Oferta actualizada · decembro 2026",
    statPuntual: "Experiencias puntuais",
    statRegular: "Programas regulares",
    statOperadores: "Clubs, escolas e operadores",
    statReservas: "As miñas reservas",
    tabAll: "Toda a oferta",
    offersTitle: "Ofertas dispoñibles",
    tabPuntual: "Visitantes · actividade puntual",
    tabRegular: "Residentes · práctica regular",
    hintPuntual: "Rutas guiadas, travesías, aluguer e grupos para un día: elixe data e quenda e reserva en menos dun minuto.",
    hintRegular: "Cursos mensuais, adestramento continuado e bonos para practicar todo o ano preto de casa.",
    search: "Buscar ruta, escola, operador, zona...",
    allZonas: "Todas as zonas",
    allCategories: "Todas as categorías",
    allLevels: "Todos os niveis",
    clearFilters: "Limpar filtros",
    operadorFilter: "Operador: {name}",
    results: "{n} ofertas dispoñibles",
    unitPersona: "persoa",
    unitMes: "mes",
    unitHora: "hora",
    unitPeople: "persoas",
    unitPlaces: "prazas",
    opTypeClub: "Club",
    opTypeEscuela: "Escola",
    opTypeOperador: "Operador",
    opTypeClubPlural: "clubs",
    opTypeEscuelaPlural: "escolas",
    opTypeOperadorPlural: "operadores",
    places: "{n} prazas por quenda",
    km: "{n} km",
    duration: "Duración",
    ctaPuntual: "Reserva rápida",
    ctaRegular: "Reservar praza",
    featured: "Destacada",
    new: "Nova",
    segmentPuntual: "Actividade puntual",
    segmentRegular: "Práctica regular",
    opKicker: "Quen che ofrece a actividade",
    opTitle: "Clubs, escolas e operadores",
    opDesc: "Entidades deportivas e empresas de turismo activo en Galicia. Consulta a súa oferta e reserva directamente.",
    opSeeOffer: "Ver oferta ({n})",
    opVerified: "Verificada",
    opDemo: "Ficha orientativa demo",
    opContact: "Contacto",
    opBookingOnly: "Solicitudes vía reserva rápida",
    modalKicker: "Reserva rápida (demo)",
    modalKickerRegular: "Alta en programa regular (demo)",
    pickDate: "Elixe a data",
    pickStart: "Data de inicio",
    pickSlot: "Elixe horario",
    pickSlotRegular: "Elixe grupo e horario",
    people: "Persoas",
    placesLabel: "Prazas",
    name: "Nome completo",
    namePlaceholder: "Ex.: Antía Gómez",
    phone: "Teléfono de contacto",
    phonePlaceholder: "+34 600 000 000",
    summary: "Resumo da solicitude",
    total: "Total estimado",
    totalMonth: "Total estimado (mensual)",
    totalHour: "Total estimado (por hora)",
    submitPuntual: "Confirmar reserva rápida",
    submitRegular: "Solicitar praza",
    cancel: "Cancelar",
    demoNote: "A reserva gárdase no servidor e rexístrase para o operador. O pago concrétase co operador ou mediante Stripe se está configurado. Se non hai conexión non se rexistra: téntao de novo.",
    successTitle: "Reserva rexistrada",
    successTitleRegular: "Solicitude de praza rexistrada",
    successBody: "Referencia {ref} · {offer} · {operator} · {date} {slot} · {n} {unit}",
    successFollow: "O operador contactará contigo para confirmar dispoñibilidade e pago. Garda a referencia.",
    sending: "Enviando…",
    errorGeneric: "Non se puido enviar a solicitude. Comproba a conexión e téntao de novo.",
    cancelError: "Non se puido cancelar a reserva.",
    cancelOffline: "Sen conexión: non se puido cancelar a reserva.",
    close: "Pechar",
    myTitle: "As miñas reservas",
    myDesc: "Gardadas neste navegador e rexistradas no servidor. Podes cancelalas antes de que o operador as confirme.",
    myStatus: "Solicitude enviada · pendente de confirmar",
    myDelete: "Cancelar",
    myRef: "Ref.",
    emptyTitle: "Non hai ofertas que coincidan cos filtros",
    emptyDesc: "Proba con outra zona, categoría ou nivel, ou limpa os filtros para ver toda a oferta.",
    emptyClear: "Limpar filtros",
    disclaimer: "Datos demo con fins de validación. Prezos e prazas orientativos: confirma sempre dispoñibilidade, condicións e seguro co club, escola ou operador antes de pagar. Na auga, chaleco obrigatorio e revisa a meteoroloxía (MeteoGalicia · 112).",
  },
  es: {
    kicker: "Módulo 5 · V2.0 · Acceso a la práctica",
    title: "Acceso a la práctica y turismo náutico",
    desc: "Oferta actualizada de clubes, escuelas y operadores con reserva rápida: actividades puntuales para visitantes y programas de práctica regular para residentes.",
    updated: "Oferta actualizada · diciembre 2026",
    statPuntual: "Experiencias puntuales",
    statRegular: "Programas regulares",
    statOperadores: "Clubes, escuelas y operadores",
    statReservas: "Mis reservas",
    tabAll: "Toda la oferta",
    offersTitle: "Ofertas disponibles",
    tabPuntual: "Visitantes · actividad puntual",
    tabRegular: "Residentes · práctica regular",
    hintPuntual: "Rutas guiadas, travesías, alquiler y grupos para un día: elige fecha y turno y reserva en menos de un minuto.",
    hintRegular: "Cursos mensuales, entrenamiento continuado y bonos para practicar todo el año cerca de casa.",
    search: "Buscar ruta, escuela, operador, zona...",
    allZonas: "Todas las zonas",
    allCategories: "Todas las categorías",
    allLevels: "Todos los niveles",
    clearFilters: "Limpiar filtros",
    operadorFilter: "Operador: {name}",
    results: "{n} ofertas disponibles",
    unitPersona: "persona",
    unitMes: "mes",
    unitHora: "hora",
    unitPeople: "personas",
    unitPlaces: "plazas",
    opTypeClub: "Club",
    opTypeEscuela: "Escuela",
    opTypeOperador: "Operador",
    opTypeClubPlural: "clubes",
    opTypeEscuelaPlural: "escuelas",
    opTypeOperadorPlural: "operadores",
    places: "{n} plazas por turno",
    km: "{n} km",
    duration: "Duración",
    ctaPuntual: "Reserva rápida",
    ctaRegular: "Reservar plaza",
    featured: "Destacada",
    new: "Nueva",
    segmentPuntual: "Actividad puntual",
    segmentRegular: "Práctica regular",
    opKicker: "Quién te ofrece la actividad",
    opTitle: "Clubes, escuelas y operadores",
    opDesc: "Entidades deportivas y empresas de turismo activo en Galicia. Consulta su oferta y reserva directamente.",
    opSeeOffer: "Ver oferta ({n})",
    opVerified: "Verificada",
    opDemo: "Ficha orientativa demo",
    opContact: "Contacto",
    opBookingOnly: "Solicitudes vía reserva rápida",
    modalKicker: "Reserva rápida (demo)",
    modalKickerRegular: "Alta en programa regular (demo)",
    pickDate: "Elige la fecha",
    pickStart: "Fecha de inicio",
    pickSlot: "Elige horario",
    pickSlotRegular: "Elige grupo y horario",
    people: "Personas",
    placesLabel: "Plazas",
    name: "Nombre completo",
    namePlaceholder: "Ej.: Antía Gómez",
    phone: "Teléfono de contacto",
    phonePlaceholder: "+34 600 000 000",
    summary: "Resumen de la solicitud",
    total: "Total estimado",
    totalMonth: "Total estimado (mensual)",
    totalHour: "Total estimado (por hora)",
    submitPuntual: "Confirmar reserva rápida",
    submitRegular: "Solicitar plaza",
    cancel: "Cancelar",
    demoNote: "La reserva se guarda en el servidor y se registra para el operador. El pago se concreta con el operador o mediante Stripe si está configurado. Si no hay conexión no se registra: inténtalo de nuevo.",
    successTitle: "Reserva registrada",
    successTitleRegular: "Solicitud de plaza registrada",
    successBody: "Referencia {ref} · {offer} · {operator} · {date} {slot} · {n} {unit}",
    successFollow: "El operador contactará contigo para confirmar disponibilidad y pago. Guarda la referencia.",
    sending: "Enviando…",
    errorGeneric: "No se pudo enviar la solicitud. Comprueba la conexión e inténtalo de nuevo.",
    cancelError: "No se pudo cancelar la reserva.",
    cancelOffline: "Sin conexión: no se pudo cancelar la reserva.",
    close: "Cerrar",
    myTitle: "Mis reservas",
    myDesc: "Guardadas en este navegador y registradas en el servidor. Puedes cancelarlas antes de que el operador las confirme.",
    myStatus: "Solicitud enviada · pendiente de confirmar",
    myDelete: "Cancelar",
    myRef: "Ref.",
    emptyTitle: "No hay ofertas que coincidan con los filtros",
    emptyDesc: "Prueba con otra zona, categoría o nivel, o limpia los filtros para ver toda la oferta.",
    emptyClear: "Limpiar filtros",
    disclaimer: "Datos demo con fines de validación. Precios y plazas orientativos: confirma siempre disponibilidad, condiciones y seguro con el club, escuela u operador antes de pagar. En el agua, chaleco obligatorio y revisa la meteorología (MeteoGalicia · 112).",
  },
  en: {
    kicker: "Module 5 · V2.0 · Access to practice",
    title: "Access to practice and nautical tourism",
    desc: "Updated offer from clubs, schools and operators with quick booking: one-off activities for visitors and regular practice programmes for residents.",
    updated: "Offer updated · December 2026",
    statPuntual: "One-off experiences",
    statRegular: "Regular programmes",
    statOperadores: "Clubs, schools and operators",
    statReservas: "My bookings",
    tabAll: "All offers",
    offersTitle: "Available offers",
    tabPuntual: "Visitors · one-off activity",
    tabRegular: "Residents · regular practice",
    hintPuntual: "Guided routes, crossings, rentals and groups for a single day: pick a date and slot and book in under a minute.",
    hintRegular: "Monthly courses, ongoing training and passes to paddle all year round close to home.",
    search: "Search route, school, operator, area...",
    allZonas: "All areas",
    allCategories: "All categories",
    allLevels: "All levels",
    clearFilters: "Clear filters",
    operadorFilter: "Operator: {name}",
    results: "{n} offers available",
    unitPersona: "person",
    unitMes: "month",
    unitHora: "hour",
    unitPeople: "people",
    unitPlaces: "places",
    opTypeClub: "Club",
    opTypeEscuela: "School",
    opTypeOperador: "Operator",
    opTypeClubPlural: "clubs",
    opTypeEscuelaPlural: "schools",
    opTypeOperadorPlural: "operators",
    places: "{n} places per slot",
    km: "{n} km",
    duration: "Duration",
    ctaPuntual: "Quick booking",
    ctaRegular: "Book a place",
    featured: "Featured",
    new: "New",
    segmentPuntual: "One-off activity",
    segmentRegular: "Regular practice",
    opKicker: "Who runs the activity",
    opTitle: "Clubs, schools and operators",
    opDesc: "Sports bodies and active tourism companies in Galicia. Browse their offer and book directly.",
    opSeeOffer: "View offer ({n})",
    opVerified: "Verified",
    opDemo: "Demo guidance profile",
    opContact: "Contact",
    opBookingOnly: "Requests via quick booking",
    modalKicker: "Quick booking (demo)",
    modalKickerRegular: "Join a regular programme (demo)",
    pickDate: "Pick a date",
    pickStart: "Start date",
    pickSlot: "Pick a slot",
    pickSlotRegular: "Pick a group and slot",
    people: "People",
    placesLabel: "Places",
    name: "Full name",
    namePlaceholder: "e.g. Antía Gómez",
    phone: "Contact phone",
    phonePlaceholder: "+34 600 000 000",
    summary: "Request summary",
    total: "Estimated total",
    totalMonth: "Estimated total (monthly)",
    totalHour: "Estimated total (per hour)",
    submitPuntual: "Confirm quick booking",
    submitRegular: "Request a place",
    cancel: "Cancel",
    demoNote: "The booking is saved on the server and registered for the operator. Payment is arranged with the operator or via Stripe if configured. If you are offline it is not registered: please try again.",
    successTitle: "Booking registered",
    successTitleRegular: "Place request registered",
    successBody: "Reference {ref} · {offer} · {operator} · {date} {slot} · {n} {unit}",
    successFollow: "The operator will contact you to confirm availability and payment. Keep the reference.",
    sending: "Sending…",
    errorGeneric: "The request could not be sent. Check your connection and try again.",
    cancelError: "The booking could not be cancelled.",
    cancelOffline: "Offline: the booking could not be cancelled.",
    close: "Close",
    myTitle: "My bookings",
    myDesc: "Stored in this browser and registered on the server. You can cancel them before the operator confirms.",
    myStatus: "Request sent · awaiting confirmation",
    myDelete: "Cancel",
    myRef: "Ref.",
    emptyTitle: "No offers match the current filters",
    emptyDesc: "Try another area, category or level, or clear the filters to see the full offer.",
    emptyClear: "Clear filters",
    disclaimer: "Demo data for validation purposes. Prices and places are indicative: always confirm availability, terms and insurance with the club, school or operator before paying. On the water, a buoyancy aid is mandatory and always check the weather (MeteoGalicia · 112).",
  },
} as const;

const RESERVAS_KEY = "piragu-turismo-reservas-v1";
const LOCALE_TAG: Record<Locale, string> = { gl: "gl-ES", es: "es-ES", en: "en-GB" };

type Reserva = {
  ref: string;
  ofertaId: string;
  ofertaNombre: string;
  operadorNombre: string;
  segmento: SegmentoOferta;
  fecha: string;
  fechaLabel: string;
  horario: string;
  personas: number;
  total: number;
  unidad: UnidadPrecio;
  nombre: string;
  telefono: string;
  createdAt: string;
  cancelToken?: string;
  status?: "solicitada" | "confirmada" | "cancelada";
  paymentStatus?: string;
};

type FormState = {
  fecha: string;
  horario: string;
  personas: number;
  nombre: string;
  telefono: string;
};

const NIVEL_STYLE: Record<NivelOferta, string> = {
  iniciacion: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
  intermedio: "bg-amber-400/10 text-amber-300 border-amber-400/20",
  avanzado: "bg-rose-400/10 text-rose-200 border-rose-400/30",
};

function tpl(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}

function toIso(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addDays(base: Date, days: number) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

function formatDuracion(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

function label(entries: { id: string; label: Localizado }[], id: string, locale: Locale) {
  const found = entries.find((e) => e.id === id);
  return found ? found.label[locale] : id;
}

function unitLabel(unidad: UnidadPrecio, copy: (typeof COPY)[Locale]) {
  if (unidad === "mes") return copy.unitMes;
  if (unidad === "hora") return copy.unitHora;
  return copy.unitPersona;
}

const OPERADOR_TIPO_META: Record<OperadorTurismo["tipo"], { icon: typeof Building2; style: string }> = {
  Club: { icon: Anchor, style: "bg-cyan-electric/10 text-cyan-electric border-cyan-electric/20" },
  Escuela: { icon: GraduationCap, style: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20" },
  Operador: { icon: Tent, style: "bg-amber-400/10 text-amber-300 border-amber-400/20" },
};

export default function TurismoPage() {
  const { settings } = useSettings();
  const locale = settings.locale;
  const copy = COPY[locale];

  const [segmento, setSegmento] = useState<"todos" | SegmentoOferta>("todos");
  const [zona, setZona] = useState<string>("Todas");
  const [categoria, setCategoria] = useState<"Todas" | CategoriaOferta>("Todas");
  const [nivel, setNivel] = useState<"Todos" | NivelOferta>("Todos");
  const [query, setQuery] = useState("");
  const [operadorSel, setOperadorSel] = useState<string | null>(null);

  const [selected, setSelected] = useState<OfertaTuristica | null>(null);
  const [form, setForm] = useState<FormState>({ fecha: "", horario: "", personas: 2, nombre: "", telefono: "" });

  const [bookings, setBookings] = useState<Reserva[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [confirmed, setConfirmed] = useState<Reserva | null>(null);
  const [today, setToday] = useState<Date | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    setToday(new Date());
    try {
      const raw = window.localStorage.getItem(RESERVAS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setBookings(parsed as Reserva[]);
      }
    } catch {
      // almacenamiento local no disponible o corrupto: seguimos en memoria
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(RESERVAS_KEY, JSON.stringify(bookings));
    } catch {
      // sin persistencia local
    }
  }, [bookings, loaded]);

  const dateOptions = useMemo(() => {
    if (!today) return [];
    const fmt = new Intl.DateTimeFormat(LOCALE_TAG[locale], { weekday: "short", day: "numeric", month: "short" });
    return Array.from({ length: 6 }, (_, i) => {
      const d = addDays(today, i + 1);
      const raw = fmt.format(d).replace(/\./g, "");
      return { iso: toIso(d), label: raw.charAt(0).toUpperCase() + raw.slice(1) };
    });
  }, [today, locale]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFERTA_TURISTICA.filter((oferta) => {
      if (segmento !== "todos" && oferta.segmento !== segmento) return false;
      if (zona !== "Todas" && oferta.zona !== zona) return false;
      if (categoria !== "Todas" && oferta.categoria !== categoria) return false;
      if (nivel !== "Todos" && oferta.nivel !== nivel) return false;
      if (operadorSel && oferta.operadorId !== operadorSel) return false;
      if (!q) return true;
      const operador = getOperador(oferta.operadorId);
      const haystack = [
        oferta.nombre,
        oferta.zona,
        oferta.descripcion[locale],
        operador?.nombre ?? "",
        operador?.ciudad ?? "",
        ...oferta.etiquetas.map((tag) => ETIQUETAS_OFERTA[tag][locale]),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [segmento, zona, categoria, nivel, operadorSel, query, locale]);

  const hasFilters =
    segmento !== "todos" || zona !== "Todas" || categoria !== "Todas" || nivel !== "Todos" || operadorSel !== null || query.trim() !== "";

  function clearFilters() {
    setSegmento("todos");
    setZona("Todas");
    setCategoria("Todas");
    setNivel("Todos");
    setOperadorSel(null);
    setQuery("");
  }

  function selectOperador(id: string) {
    setOperadorSel(id);
    setSegmento("todos");
    setZona("Todas");
    setCategoria("Todas");
    setNivel("Todos");
    setQuery("");
    window.setTimeout(() => document.getElementById("ofertas")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }

  function openBooking(oferta: OfertaTuristica) {
    const firstIso = dateOptions[0]?.iso || (today ? toIso(addDays(today, 1)) : "");
    setBookingError(null);
    setForm({
      fecha: firstIso,
      horario: oferta.horarios[0][locale],
      personas: oferta.segmento === "regular" ? 1 : Math.min(2, oferta.plazasPorTurno),
      nombre: "",
      telefono: "",
    });
    setSelected(oferta);
  }

  function changeDate(iso: string) {
    setForm((prev) => ({ ...prev, fecha: iso }));
  }

  function changePersonas(delta: number) {
    if (!selected) return;
    setForm((prev) => ({
      ...prev,
      personas: Math.max(1, Math.min(selected.plazasPorTurno, prev.personas + delta)),
    }));
  }

  function totalEstimado(oferta: OfertaTuristica, personas: number) {
    return oferta.precio * personas;
  }

  async function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || submitting) return;
    setBookingError(null);
    const operador = getOperador(selected.operadorId);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          offerId: selected.id,
          segment: selected.segmento,
          date: form.fecha,
          slot: form.horario,
          people: form.personas,
          name: form.nombre.trim(),
          phone: form.telefono.trim(),
          locale,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | {
            ok?: boolean;
            error?: string;
            booking?: {
              reference: string;
              status: "solicitada" | "confirmada";
              paymentStatus: string;
              checkoutUrl: string | null;
              cancelToken: string;
              estimatedTotal: number;
            };
          }
        | null;
      if (!res.ok || !data?.ok || !data.booking) {
        setBookingError(
          res.status === 429
            ? locale === "gl"
              ? "Demasiadas peticións. Espera uns segundos e téntao de novo."
              : locale === "en"
              ? "Too many requests. Wait a few seconds and try again."
              : "Demasiadas peticiones. Espera unos segundos e inténtalo de nuevo."
            : data?.error || copy.errorGeneric
        );
        return;
      }
      const b = data.booking;
      const fechaLabel = dateOptions.find((d) => d.iso === form.fecha)?.label || form.fecha;
      const reserva: Reserva = {
        ref: b.reference,
        ofertaId: selected.id,
        ofertaNombre: selected.nombre,
        operadorNombre: operador?.nombre ?? selected.operadorId,
        segmento: selected.segmento,
        fecha: form.fecha,
        fechaLabel,
        horario: form.horario,
        personas: form.personas,
        total: typeof b.estimatedTotal === "number" ? b.estimatedTotal : totalEstimado(selected, form.personas),
        unidad: selected.unidadPrecio,
        nombre: form.nombre.trim(),
        telefono: form.telefono.trim(),
        createdAt: new Date().toISOString(),
        cancelToken: b.cancelToken,
        status: b.status,
        paymentStatus: b.paymentStatus,
      };
      setBookings((prev) => [reserva, ...prev]);
      setConfirmed(reserva);
      setSelected(null);
      if (b.checkoutUrl && /^https:\/\/checkout\.stripe\.com\//.test(b.checkoutUrl)) {
        window.location.assign(b.checkoutUrl);
        return;
      }
      window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 60);
    } catch {
      setBookingError(copy.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteBooking(ref: string) {
    const target = bookings.find((b) => b.ref === ref);
    if (target?.cancelToken) {
      try {
        const res = await fetch("/api/bookings", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: ref, cancelToken: target.cancelToken }),
        });
        if (!res.ok && res.status !== 404) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          setBookingError(data?.error || copy.cancelError);
          return;
        }
      } catch {
        setBookingError(copy.cancelOffline);
        return;
      }
    }
    setBookingError(null);
    setBookings((prev) => prev.filter((b) => b.ref !== ref));
    setConfirmed((prev) => (prev && prev.ref === ref ? null : prev));
  }

  function operadorTipoLabel(tipo: OperadorTurismo["tipo"]) {
    if (tipo === "Club") return copy.opTypeClub;
    if (tipo === "Escuela") return copy.opTypeEscuela;
    return copy.opTypeOperador;
  }

  const operadorSelData = operadorSel ? getOperador(operadorSel) : null;
  const segmentHint = segmento === "puntual" ? copy.hintPuntual : segmento === "regular" ? copy.hintRegular : null;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric">{copy.kicker}</p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] text-emerald-200">
            <CalendarCheck size={12} /> {copy.updated}
          </span>
        </div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-400/10 text-rose-300 ring-1 ring-rose-400/20">
            <Compass size={20} />
          </span>
          {copy.title}
        </h1>
        <p className="mt-2 text-white/60 max-w-3xl leading-relaxed">{copy.desc}</p>
      </div>

      {/* IPS compacto para actividades en auga */}
      <IpsBoard variant="compact" zoneIds={["arosa", "vigo", "pontevedra", "bocana-vigo", "costa-morte", "fisterra"]} className="mb-6" />

      {/* Confirmation banner */}
      {confirmed && (
        <div className="mb-6 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-50">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <CheckCircle2 size={18} className="mt-0.5 text-emerald-300 shrink-0" />
              <div>
                <p className="font-semibold">
                  {confirmed.segmento === "regular" ? copy.successTitleRegular : copy.successTitle}
                </p>
                <p className="mt-1 text-emerald-100/90">
                  {tpl(copy.successBody, {
                    ref: confirmed.ref,
                    offer: confirmed.ofertaNombre,
                    operator: confirmed.operadorNombre,
                    date: confirmed.fechaLabel,
                    slot: confirmed.horario,
                    n: confirmed.personas,
                    unit: confirmed.segmento === "regular" ? copy.unitPlaces : copy.unitPeople,
                  })}
                </p>
                <p className="mt-1 text-xs text-emerald-100/70">{copy.successFollow}</p>
              </div>
            </div>
            <button
              type="button"
              aria-label={copy.close}
              onClick={() => setConfirmed(null)}
              className="rounded-md p-1 text-emerald-100/60 hover:bg-white/10 hover:text-emerald-50"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Stats strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 mb-6">
        <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-[11px] uppercase tracking-wider text-white/45">{copy.statPuntual}</p>
          <p className="mt-1 text-2xl font-bold text-white">{TURISMO_STATS.puntuales}</p>
          <p className="mt-1 text-xs text-white/50">{copy.tabPuntual}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-[11px] uppercase tracking-wider text-white/45">{copy.statRegular}</p>
          <p className="mt-1 text-2xl font-bold text-white">{TURISMO_STATS.regulares}</p>
          <p className="mt-1 text-xs text-white/50">{copy.tabRegular}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-[11px] uppercase tracking-wider text-white/45">{copy.statOperadores}</p>
          <p className="mt-1 text-2xl font-bold text-white">{TURISMO_STATS.operadores}</p>
          <p className="mt-1 text-xs text-white/50">
            {TURISMO_STATS.clubes} {copy.opTypeClubPlural} · {TURISMO_STATS.escuelas} {copy.opTypeEscuelaPlural} · {TURISMO_STATS.empresas} {copy.opTypeOperadorPlural}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-[11px] uppercase tracking-wider text-white/45">{copy.statReservas}</p>
          <p className="mt-1 text-2xl font-bold text-white">{bookings.length}</p>
          <p className="mt-1 text-xs text-white/50">{copy.updated}</p>
        </div>
      </div>

      {/* My bookings */}
      {bookings.length > 0 && (
        <div className="mb-6 rounded-2xl border border-white/10 bg-ocean-800/40 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Ticket size={18} className="text-cyan-electric" />
              <h2 className="font-semibold text-white">{copy.myTitle}</h2>
            </div>
            <p className="text-xs text-white/50">{copy.myDesc}</p>
          </div>
          {bookingError && (
            <p className="mb-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100" role="alert">
              {bookingError}
            </p>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            {bookings.map((b) => (
              <div key={b.ref} className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-cyan-electric">{copy.myRef} {b.ref}</span>
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2 py-0.5 text-[10px]",
                          b.segmento === "regular"
                            ? "border-violet-400/20 bg-violet-400/10 text-violet-200"
                            : "border-cyan-electric/20 bg-cyan-electric/10 text-cyan-electric"
                        )}
                      >
                        {b.segmento === "regular" ? copy.segmentRegular : copy.segmentPuntual}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-white leading-snug">{b.ofertaNombre}</p>
                    <p className="text-xs text-white/55">{b.operadorNombre}</p>
                    <p className="mt-1 text-xs text-white/65">
                      {b.fechaLabel} · {b.horario} · {b.personas} {b.segmento === "regular" ? copy.unitPlaces : copy.unitPeople}
                    </p>
                    <p className="mt-1 text-xs text-white/65">
                      {b.nombre} · {b.telefono} · <span className="font-semibold text-white">{b.total} €</span>{" "}
                      {b.unidad === "mes" ? `/ ${copy.unitMes}` : b.unidad === "hora" ? `/ ${copy.unitHora}` : ""}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-amber-200/90">
                      <Clock size={11} /> {copy.myStatus}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBooking(b.ref)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] text-white/60 hover:border-rose-400/30 hover:bg-rose-400/10 hover:text-rose-200 transition"
                  >
                    <Trash2 size={12} /> {copy.myDelete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Segment selector + filters */}
      <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-4 mb-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSegmento("todos")}
            className={cn(
              "rounded-lg px-3.5 py-2 text-xs font-medium border transition",
              segmento === "todos"
                ? "bg-cyan-electric/15 text-cyan-electric border-cyan-electric/35"
                : "bg-white/5 text-white/65 border-white/10 hover:border-white/25"
            )}
          >
            {copy.tabAll} ({TURISMO_STATS.ofertas})
          </button>
          {SEGMENTOS_OFERTA.map((seg) => {
            const count = seg.id === "puntual" ? TURISMO_STATS.puntuales : TURISMO_STATS.regulares;
            const Icon = seg.id === "puntual" ? Sparkles : Repeat;
            const active = segmento === seg.id;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => setSegmento(seg.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border transition",
                  active
                    ? seg.id === "regular"
                      ? "bg-violet-400/15 text-violet-200 border-violet-400/35"
                      : "bg-cyan-electric/15 text-cyan-electric border-cyan-electric/35"
                    : "bg-white/5 text-white/65 border-white/10 hover:border-white/25"
                )}
              >
                <Icon size={14} />
                {seg.label[locale]} ({count})
              </button>
            );
          })}
        </div>

        {segmentHint && (
          <p className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/65 leading-relaxed">
            {segmentHint}
          </p>
        )}

        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.search}
              aria-label={copy.search}
              className="w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-electric/50"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={zona}
              onChange={(e) => setZona(e.target.value)}
              aria-label={copy.allZonas}
              className="rounded-lg border border-white/10 bg-ocean-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-electric/50"
            >
              <option value="Todas">{copy.allZonas}</option>
              {ZONAS_TURISMO.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as "Todas" | CategoriaOferta)}
              aria-label={copy.allCategories}
              className="rounded-lg border border-white/10 bg-ocean-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-electric/50"
            >
              <option value="Todas">{copy.allCategories}</option>
              {CATEGORIAS_OFERTA.map((c) => (
                <option key={c.id} value={c.id}>{c.label[locale]}</option>
              ))}
            </select>
            <select
              value={nivel}
              onChange={(e) => setNivel(e.target.value as "Todos" | NivelOferta)}
              aria-label={copy.allLevels}
              className="rounded-lg border border-white/10 bg-ocean-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-electric/50"
            >
              <option value="Todos">{copy.allLevels}</option>
              {NIVELES_OFERTA.map((n) => (
                <option key={n.id} value={n.id}>{n.label[locale]}</option>
              ))}
            </select>
          </div>
        </div>

        {(hasFilters || operadorSelData) && (
          <div className="flex flex-wrap items-center gap-2">
            {operadorSelData && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-electric/25 bg-cyan-electric/10 px-3 py-1 text-xs text-cyan-electric">
                {tpl(copy.operadorFilter, { name: operadorSelData.nombre })}
                <button type="button" onClick={() => setOperadorSel(null)} aria-label={copy.clearFilters} className="hover:text-white">
                  <X size={12} />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/65 hover:border-white/25 hover:text-white transition"
            >
              <X size={12} /> {copy.clearFilters}
            </button>
          </div>
        )}
      </div>

      {/* Offers grid */}
      <section id="ofertas" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Waves size={18} className="text-cyan-electric" />
            {copy.offersTitle}
          </h2>
          <p className="text-xs text-white/50">{tpl(copy.results, { n: filtered.length })}</p>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-10 text-center">
            <p className="text-white/80 font-medium">{copy.emptyTitle}</p>
            <p className="mt-1 text-sm text-white/50 max-w-md mx-auto">{copy.emptyDesc}</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-4 py-2 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition"
            >
              {copy.emptyClear}
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((oferta) => {
              const operador = getOperador(oferta.operadorId);
              const esRegular = oferta.segmento === "regular";
              const tipoMeta = operador ? OPERADOR_TIPO_META[operador.tipo] : null;
              const TipoIcon = tipoMeta?.icon;
              return (
                <article
                  key={oferta.id}
                  className="group rounded-2xl border border-white/10 bg-ocean-800/40 overflow-hidden hover:border-cyan-electric/30 transition flex flex-col"
                >
                  <div
                    className={cn(
                      "relative h-36 overflow-hidden",
                      esRegular
                        ? "bg-gradient-to-br from-violet-900/50 via-ocean-800 to-ocean-900"
                        : "bg-gradient-to-br from-ocean-700 via-ocean-800 to-ocean-900"
                    )}
                  >
                    <div
                      className="absolute inset-0 opacity-40"
                      style={{
                        backgroundImage: esRegular
                          ? "radial-gradient(ellipse 70% 60% at 65% 25%, rgba(167,139,250,0.35), transparent 60%), radial-gradient(ellipse 50% 50% at 15% 80%, rgba(0,120,180,0.25), transparent 60%)"
                          : "radial-gradient(ellipse 70% 60% at 60% 30%, rgba(0,212,255,0.35), transparent 60%), radial-gradient(ellipse 50% 50% at 20% 80%, rgba(0,120,180,0.25), transparent 60%)",
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      {esRegular ? (
                        <Repeat size={58} className="text-violet-300/15" />
                      ) : (
                        <Waves size={58} className="text-cyan-electric/15" />
                      )}
                    </div>
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-[10px] font-medium", NIVEL_STYLE[oferta.nivel])}>
                        {label(NIVELES_OFERTA, oferta.nivel, locale)}
                      </span>
                      {oferta.destacada && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-cyan-electric/20 bg-cyan-electric/10 px-2.5 py-1 text-[10px] font-medium text-cyan-electric">
                          <Star size={10} /> {copy.featured}
                        </span>
                      )}
                      {oferta.nueva && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-200">
                          <Sparkles size={10} /> {copy.new}
                        </span>
                      )}
                    </div>
                    <div className="absolute top-3 right-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-1 text-[10px] font-medium",
                          esRegular
                            ? "border-violet-400/25 bg-violet-400/10 text-violet-200"
                            : "border-cyan-electric/20 bg-ocean-950/50 text-cyan-electric"
                        )}
                      >
                        {esRegular ? copy.segmentRegular : copy.segmentPuntual}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 flex items-center gap-1 text-xs text-white/80">
                      <MapPin size={12} className="text-cyan-electric" />
                      {oferta.zona}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/55">
                      <span className="text-cyan-electric/80">{label(CATEGORIAS_OFERTA, oferta.categoria, locale)}</span>
                      <span>·</span>
                      {operador && tipoMeta && TipoIcon && (
                        <button
                          type="button"
                          onClick={() => selectOperador(operador.id)}
                          className="inline-flex items-center gap-1 hover:text-cyan-electric transition"
                          title={tpl(copy.opSeeOffer, { n: OFERTA_TURISTICA.filter((o) => o.operadorId === operador.id).length })}
                        >
                          <TipoIcon size={12} />
                          {operadorTipoLabel(operador.tipo)} · {operador.nombre}
                        </button>
                      )}
                    </div>

                    <h3 className="mt-2 text-lg font-semibold text-white leading-snug">{oferta.nombre}</h3>
                    <p className="mt-2 text-sm text-white/60 leading-relaxed flex-1">{oferta.descripcion[locale]}</p>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-white/70">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={13} className="text-cyan-electric/70" />
                        {formatDuracion(oferta.duracionMin)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users size={13} className="text-cyan-electric/70" />
                        {tpl(copy.places, { n: oferta.plazasPorTurno })}
                      </span>
                      {oferta.frecuencia && (
                        <span className="inline-flex items-center gap-1.5 col-span-2">
                          <Repeat size={13} className="text-violet-300/80" />
                          {oferta.frecuencia[locale]}
                        </span>
                      )}
                      {typeof oferta.distanciaKm === "number" && (
                        <span className="inline-flex items-center gap-1.5 col-span-2">
                          <Route size={13} className="text-cyan-electric/70" />
                          {tpl(copy.km, { n: oferta.distanciaKm })}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {oferta.etiquetas.slice(0, 4).map((tag) => (
                        <span key={tag} className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-white/60">
                          {ETIQUETAS_OFERTA[tag][locale]}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xl font-bold text-white">{oferta.precio} €</span>
                        <span className="text-xs text-white/45 ml-1">/ {unitLabel(oferta.unidadPrecio, copy)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openBooking(oferta)}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition",
                          esRegular
                            ? "bg-violet-300 text-ocean-950 hover:bg-violet-200"
                            : "bg-cyan-electric text-ocean-950 hover:bg-cyan-glow"
                        )}
                      >
                        {esRegular ? copy.ctaRegular : copy.ctaPuntual}
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Operators */}
      <section className="mt-12">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-1">{copy.opKicker}</p>
          <h2 className="text-xl font-semibold text-white">{copy.opTitle}</h2>
          <p className="mt-1 text-sm text-white/55 max-w-2xl">{copy.opDesc}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {OPERADORES.map((op) => {
            const meta = OPERADOR_TIPO_META[op.tipo];
            const Icon = meta.icon;
            const ofertasCount = OFERTA_TURISTICA.filter((o) => o.operadorId === op.id).length;
            const hasContact = Boolean(op.web || op.email || op.telefono);
            return (
              <div key={op.id} className="rounded-2xl border border-white/10 bg-ocean-800/40 p-4 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium", meta.style)}>
                    <Icon size={11} /> {operadorTipoLabel(op.tipo)}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px]",
                      op.verificada
                        ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                        : "border-white/10 bg-white/[0.04] text-white/45"
                    )}
                  >
                    {op.verificada ? <ShieldCheck size={10} /> : <Info size={10} />}
                    {op.verificada ? copy.opVerified : copy.opDemo}
                  </span>
                </div>
                <h3 className="mt-2.5 font-semibold text-white leading-snug">{op.nombre}</h3>
                <p className="mt-0.5 text-xs text-white/50 inline-flex items-center gap-1">
                  <MapPin size={11} className="text-cyan-electric/70" /> {op.ciudad} · {op.zona}
                </p>
                <p className="mt-2 text-sm text-white/60 leading-relaxed flex-1">{op.descripcion[locale]}</p>

                {hasContact && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    {op.web && (
                      <a
                        href={op.web}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-white/70 hover:text-cyan-electric hover:border-cyan-electric/30 transition"
                      >
                        <Globe size={12} /> Web
                      </a>
                    )}
                    {op.telefono && (
                      <a
                        href={`tel:${op.telefono.replace(/\s+/g, "")}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-white/70 hover:text-cyan-electric hover:border-cyan-electric/30 transition"
                      >
                        <Phone size={12} /> {op.telefono}
                      </a>
                    )}
                    {op.email && (
                      <a
                        href={`mailto:${op.email}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-white/70 hover:text-cyan-electric hover:border-cyan-electric/30 transition"
                      >
                        <Mail size={12} /> {copy.opContact}
                      </a>
                    )}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-xs text-white/45">{hasContact ? null : copy.opBookingOnly}</span>
                  <button
                    type="button"
                    onClick={() => selectOperador(op.id)}
                    disabled={ofertasCount === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-electric/25 bg-cyan-electric/10 px-3 py-1.5 text-xs font-medium text-cyan-electric hover:bg-cyan-electric/20 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {tpl(copy.opSeeOffer, { n: ofertasCount })} <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Disclaimer */}
      <div className="mt-8 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-white/50 leading-relaxed">
        <Info size={14} className="mt-0.5 shrink-0 text-cyan-electric/70" />
        <p>{copy.disclaimer}</p>
      </div>

      {/* Booking modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selected.segmento === "regular" ? copy.modalKickerRegular : copy.modalKicker}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-ocean-900 shadow-2xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
              <div>
                <p className="text-xs text-cyan-electric uppercase tracking-wider">
                  {selected.segmento === "regular" ? copy.modalKickerRegular : copy.modalKicker}
                </p>
                <h3 className="text-lg font-semibold text-white mt-1 leading-snug">{selected.nombre}</h3>
                <p className="text-sm text-white/50">
                  {getOperador(selected.operadorId)?.nombre} · {selected.zona}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={copy.close}
                className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={submitBooking} className="p-5 space-y-4">
              <div>
                <span className="block text-sm text-white/70 mb-2">
                  {selected.segmento === "regular" ? copy.pickStart : copy.pickDate}
                </span>
                <div className="flex flex-wrap gap-2">
                  {dateOptions.map((d) => (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => changeDate(d.iso)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs transition",
                        form.fecha === d.iso
                          ? "border-cyan-electric/50 bg-cyan-electric/15 text-cyan-electric"
                          : "border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25"
                      )}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-sm text-white/70 mb-2">
                  {selected.segmento === "regular" ? copy.pickSlotRegular : copy.pickSlot}
                </span>
                <div className="flex flex-wrap gap-2">
                  {selected.horarios.map((h) => {
                    const horario = h[locale];
                    return (
                      <button
                        key={horario}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, horario }))}
                        className={cn(
                          "rounded-lg border px-3 py-1.5 text-xs transition",
                          form.horario === horario
                            ? "border-cyan-electric/50 bg-cyan-electric/15 text-cyan-electric"
                            : "border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25"
                        )}
                      >
                        {horario}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-white/70">
                  {selected.segmento === "regular" ? copy.placesLabel : copy.people}
                </span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changePersonas(-1)}
                    aria-label="-"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 hover:border-white/25 disabled:opacity-40"
                    disabled={form.personas <= 1}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold text-white">{form.personas}</span>
                  <button
                    type="button"
                    onClick={() => changePersonas(1)}
                    aria-label="+"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 hover:border-white/25 disabled:opacity-40"
                    disabled={form.personas >= selected.plazasPorTurno}
                  >
                    <Plus size={14} />
                  </button>
                  <span className="text-xs text-white/40">/ {selected.plazasPorTurno}</span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="text-white/70">{copy.name}</span>
                  <input
                    value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    placeholder={copy.namePlaceholder}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white placeholder:text-white/25 outline-none focus:border-cyan-electric/50"
                    required
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-white/70">{copy.phone}</span>
                  <input
                    value={form.telefono}
                    onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                    placeholder={copy.phonePlaceholder}
                    inputMode="tel"
                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white placeholder:text-white/25 outline-none focus:border-cyan-electric/50"
                    required
                  />
                </label>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs text-white/65 space-y-1">
                <p className="text-white/80 font-medium">{copy.summary}</p>
                <p>
                  {label(CATEGORIAS_OFERTA, selected.categoria, locale)} · {label(NIVELES_OFERTA, selected.nivel, locale)} ·{" "}
                  {formatDuracion(selected.duracionMin)}
                  {selected.frecuencia ? ` · ${selected.frecuencia[locale]}` : ""}
                </p>
                <p>
                  {dateOptions.find((d) => d.iso === form.fecha)?.label || form.fecha} · {form.horario} · {form.personas}{" "}
                  {selected.segmento === "regular" ? copy.unitPlaces : copy.unitPeople}
                </p>
                <p className="pt-1 text-sm text-white">
                  {selected.unidadPrecio === "mes" ? copy.totalMonth : selected.unidadPrecio === "hora" ? copy.totalHour : copy.total}:
                  <span className="font-bold ml-1">
                    {totalEstimado(selected, form.personas)} €
                    {selected.unidadPrecio === "mes" ? ` / ${copy.unitMes}` : selected.unidadPrecio === "hora" ? ` / ${copy.unitHora}` : ""}
                  </span>
                </p>
              </div>

              {bookingError && (
                <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100" role="alert" data-testid="booking-error">
                  {bookingError}
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="w-full sm:w-auto rounded-lg border border-white/10 px-4 py-2.5 text-sm text-white/70 hover:border-white/25 hover:text-white transition"
                >
                  {copy.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="booking-submit"
                  className={cn(
                    "w-full flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-ocean-950 transition disabled:cursor-not-allowed disabled:opacity-60",
                    selected.segmento === "regular" ? "bg-violet-300 hover:bg-violet-200" : "bg-cyan-electric hover:bg-cyan-glow"
                  )}
                >
                  {submitting ? copy.sending : selected.segmento === "regular" ? copy.submitRegular : copy.submitPuntual}
                </button>
              </div>
              <p className="text-[10px] text-white/35 text-center leading-relaxed">{copy.demoNote}</p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
