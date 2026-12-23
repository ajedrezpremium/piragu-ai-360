"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CloudSun,
  Database,
  Info,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Phone,
  Radio,
  Shield,
  Siren,
  WifiOff,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/components/SettingsProvider";
import { IpsBoardView } from "@/components/IpsBoard";
import { useIps } from "@/lib/client/use-ips";
import type { CheckinDto, CheckinStatus, CreateCheckinInput } from "@/lib/types/domain";
import {
  BOAT_TYPES,
  ZONE_NAMES,
  checkinCreateSchemaClient,
  firstIssue,
} from "@/lib/validation/schemas";
import {
  CHECKINS_CHANGED_EVENT,
  QUEUE_FLUSHED_EVENT,
  enqueueCheckin,
  enqueueCheckout,
  flushOfflineQueue,
  readCheckinTokens,
  readQueue,
  removeCheckinToken,
  saveCheckinToken,
} from "@/lib/client/offline-queue";

const SOS_STORAGE_KEY = "piragu-sos-active-v1";

const COPY = {
  gl: {
    kicker: "Módulo 3 · Seguridade na auga · v3.0",
    title: "Seguridade e control na auga",
    desc: "Saídas reais rexistradas con check-in/out, índice de perigosidade IPS con meteoroloxía en directo e protocolo SOS. A seguridade é a prioridade absoluta.",
    linkBeacons: "Balizas GPS e zonas perigosas",
    btnCheckin: "Check-in / Check-out",
    btnSos: "Protocolo SOS",
    kpiInWater: "Embarcacións na auga",
    kpiInWaterNote: "Saídas activas nas últimas 24 h",
    kpiInWaterNoteEmpty: "Sen saídas activas",
    kpiDelays: "Atrasos detectados",
    kpiDelaysOk: "Sen incidencias",
    kpiDelaysWarn: "Require seguimento",
    kpiZones: "Zonas con risco alto/peligro",
    kpiZonesNote: "IPS en directo · {total} zonas",
    kpiZonesNoData: "IPS sen datos",
    kpiSos: "Protocolo SOS",
    kpiSosReady: "Listo",
    kpiSosActive: "ACTIVO",
    kpiSosNote: "112 · Salvamento 900 202 202",
    checkinTitle: "Rexistrar saída (check-in)",
    formAthlete: "Deportista / tripulación",
    formAthletePh: "Ex.: Antía Gómez",
    formBoat: "Embarcación (ID/nome)",
    formBoatPh: "Ex.: K1-Nelo-07",
    formType: "Tipo",
    formZone: "Zona",
    formEta: "Hora de regreso estimada",
    formEtaHint: "Entre agora e as próximas 24 h.",
    formContact: "Teléfono de emerxencia (opcional)",
    formContactPh: "+34 600 000 000",
    formSubmit: "Confirmar check-in",
    formSending: "Rexistrando…",
    formCancel: "Cancelar",
    formNote:
      "Gardamos só os datos necesarios para a seguridade da saída. O código de peche (check-out) gárdase neste dispositivo e non se mostra a terceiros.",
    formIpsNow: "IPS actual da zona",
    formIpsBlocked: "Peligro (***): a actividade está suspendida. Valora non saír.",
    formIpsHigh: "Risco alto (**): só grupos guiados con medidas reforzadas.",
    formIpsIncomplete: "IPS incompleto: faltan datos meteorolóxicos.",
    tableTitle: "Embarcacións na auga",
    tableLive: "EN VIVO",
    tableDesc: "Rexistro real de saídas (últimas 24 h). Actualízase cada 20 s.",
    persistenceSupabase: "Supabase · persistencia real",
    persistenceMemory: "Memoria do servidor (demo)",
    tableId: "ID",
    tableAthlete: "Deportista",
    tableBoat: "Embarcación",
    tableZone: "Zona",
    tableDeparture: "Saída",
    tableEta: "Regreso est.",
    tableStatus: "Estado",
    tableAction: "Acción",
    tableEmpty: "Non hai saídas rexistradas nas últimas 24 horas. Rexistra a primeira co botón Check-in.",
    loading: "Cargando saídas…",
    loadError: "Non se puideron cargar as saídas: {msg}",
    statusOnWater: "na auga",
    statusOverdue: "retraso",
    statusReturned: "regresado",
    checkout: "Check-out",
    checkoutBusy: "Pechando…",
    checkoutQueued: "en cola",
    closed: "Pechado",
    checkoutOther: "Só se pode pechar desde o dispositivo que rexistrou a saída.",
    successCheckin: "Check-in rexistrado: {name} ({boat}) en {zone}. ID {id}. Garda este dispositivo para facer o check-out.",
    queuedCheckin: "Sen conexión: a saída gardouse na cola offline e enviarase automaticamente ao recuperar conexión.",
    checkoutDone: "Check-out rexistrado: {name} regresou a terra.",
    queuedCheckout: "Sen conexión: o check-out gardouse na cola e enviarase automaticamente ao recuperar conexión.",
    flushDone: "Cola offline enviada: {n} operación(s).",
    flushFailed: "Algunhas operacións da cola offline foron rexeitadas ({n}).",
    queuedPending: "Tes {n} operación(s) pendentes na cola offline. Enviaranse ao recuperar conexión.",
    sendNow: "Enviar agora",
    genericError: "Non se puido completar a operación. Téntao de novo.",
    rateLimited: "Demasiadas peticións. Espera uns segundos e téntao de novo.",
    sosTitle: "Protocolo SOS",
    sosDesc:
      "O botón SOS rexistra un aviso real coa túa posición (se a autorizas) no rexistro do club e mostra o protocolo de emerxencia. Non contacta automaticamente con Salvamento Marítimo: chama sempre ao 112.",
    sosBtn: "Activar SOS real",
    sosConfirmTitle: "Confirmar activación do SOS",
    sosConfirmDesc:
      "Vas rexistrar un aviso SOS real. Se estás nunha emerxencia, chama primeiro ao 112. Podes cancelalo se foi un erro.",
    sosName: "Nome / tripulación (opcional)",
    sosNamePh: "Ex.: Antía · K1",
    sosBoat: "Embarcación (opcional)",
    sosBoatPh: "Ex.: K1-Nelo-07",
    sosConfirmBtn: "Si, activar SOS",
    sosBack: "Volver",
    sosActiveHeading: "SOS ACTIVADO",
    sosActiveNote: "Aviso rexistrado no rexistro do club. NON contacta automaticamente con Salvamento Marítimo: chama ao 112 agora.",
    sosRegisteredAt: "Rexistrado ás",
    sosCoords: "Posición",
    sosCoordsNone: "non dispoñible (permiso denegado ou GPS sen sinal)",
    sosZone: "Zona",
    sosCall112: "Chamar 112 (Emerxencias)",
    sosCallSalvamento: "Salvamento Marítimo 900 202 202",
    sosCancel: "Cancelar aviso (foi un erro)",
    sosCancelling: "Cancelando…",
    sosCancelled: "Aviso SOS cancelado.",
    sosError: "Non se puido rexistrar o SOS.",
    sosOffline: "Sen conexión: o SOS NON se puido rexistrar. Chama ao 112 inmediatamente.",
    sosCancelError: "Non se puido cancelar o SOS.",
    sosProtocol1: "Mantén a calma e permanece xunto á embarcación.",
    sosProtocol2: "Activa o chaleco e o silbato ou luz se os tes.",
    sosProtocol3: "Indica posición, rumbo e número de persoas ao 112.",
    infoTitle: "Como funciona",
    infoP1: "O check-out só se pode facer desde este dispositivo mediante un código de peche que non se mostra na listaxe pública.",
    infoP2: "Se perdes a conexión, as saídas gárdanse en cola e envíanse automaticamente ao volver a internet. O IPS e o SOS non se usan nunca con datos en caché.",
    infoP3: "O IPS é orientativo e non substitúe os avisos oficiais (AEMET/MeteoGalicia) nin a decisión do patrón.",
    srIpsNow: "Nivel IPS actual da zona seleccionada",
  },
  es: {
    kicker: "Módulo 3 · Seguridad en el agua · v3.0",
    title: "Seguridad y control en el agua",
    desc: "Salidas reales registradas con check-in/out, índice de peligrosidad IPS con meteorología en directo y protocolo SOS. La seguridad es la prioridad absoluta.",
    linkBeacons: "Balizas GPS y zonas peligrosas",
    btnCheckin: "Check-in / Check-out",
    btnSos: "Protocolo SOS",
    kpiInWater: "Embarcaciones en el agua",
    kpiInWaterNote: "Salidas activas en las últimas 24 h",
    kpiInWaterNoteEmpty: "Sin salidas activas",
    kpiDelays: "Retrasos detectados",
    kpiDelaysOk: "Sin incidencias",
    kpiDelaysWarn: "Requiere seguimiento",
    kpiZones: "Zonas con riesgo alto/peligro",
    kpiZonesNote: "IPS en directo · {total} zonas",
    kpiZonesNoData: "IPS sin datos",
    kpiSos: "Protocolo SOS",
    kpiSosReady: "Listo",
    kpiSosActive: "ACTIVO",
    kpiSosNote: "112 · Salvamento 900 202 202",
    checkinTitle: "Registrar salida (check-in)",
    formAthlete: "Deportista / tripulación",
    formAthletePh: "Ej.: Antía Gómez",
    formBoat: "Embarcación (ID/nombre)",
    formBoatPh: "Ej.: K1-Nelo-07",
    formType: "Tipo",
    formZone: "Zona",
    formEta: "Hora de regreso estimada",
    formEtaHint: "Entre ahora y las próximas 24 h.",
    formContact: "Teléfono de emergencia (opcional)",
    formContactPh: "+34 600 000 000",
    formSubmit: "Confirmar check-in",
    formSending: "Registrando…",
    formCancel: "Cancelar",
    formNote:
      "Guardamos solo los datos necesarios para la seguridad de la salida. El código de cierre (check-out) se guarda en este dispositivo y no se muestra a terceros.",
    formIpsNow: "IPS actual de la zona",
    formIpsBlocked: "Peligro (***): la actividad está suspendida. Valora no salir.",
    formIpsHigh: "Riesgo alto (**): solo grupos guiados con medidas reforzadas.",
    formIpsIncomplete: "IPS incompleto: faltan datos meteorológicos.",
    tableTitle: "Embarcaciones en el agua",
    tableLive: "EN VIVO",
    tableDesc: "Registro real de salidas (últimas 24 h). Se actualiza cada 20 s.",
    persistenceSupabase: "Supabase · persistencia real",
    persistenceMemory: "Memoria del servidor (demo)",
    tableId: "ID",
    tableAthlete: "Deportista",
    tableBoat: "Embarcación",
    tableZone: "Zona",
    tableDeparture: "Salida",
    tableEta: "Regreso est.",
    tableStatus: "Estado",
    tableAction: "Acción",
    tableEmpty: "No hay salidas registradas en las últimas 24 horas. Registra la primera con el botón Check-in.",
    loading: "Cargando salidas…",
    loadError: "No se pudieron cargar las salidas: {msg}",
    statusOnWater: "en el agua",
    statusOverdue: "retraso",
    statusReturned: "regresado",
    checkout: "Check-out",
    checkoutBusy: "Cerrando…",
    checkoutQueued: "en cola",
    closed: "Cerrado",
    checkoutOther: "Solo se puede cerrar desde el dispositivo que registró la salida.",
    successCheckin: "Check-in registrado: {name} ({boat}) en {zone}. ID {id}. Guarda este dispositivo para hacer el check-out.",
    queuedCheckin: "Sin conexión: la salida se guardó en la cola offline y se enviará automáticamente al recuperar conexión.",
    checkoutDone: "Check-out registrado: {name} ha regresado a tierra.",
    queuedCheckout: "Sin conexión: el check-out se guardó en la cola y se enviará automáticamente al recuperar conexión.",
    flushDone: "Cola offline enviada: {n} operación(es).",
    flushFailed: "Algunas operaciones de la cola offline fueron rechazadas ({n}).",
    queuedPending: "Tienes {n} operación(es) pendientes en la cola offline. Se enviarán al recuperar conexión.",
    sendNow: "Enviar ahora",
    genericError: "No se pudo completar la operación. Inténtalo de nuevo.",
    rateLimited: "Demasiadas peticiones. Espera unos segundos e inténtalo de nuevo.",
    sosTitle: "Protocolo SOS",
    sosDesc:
      "El botón SOS registra un aviso real con tu posición (si la autorizas) en el registro del club y muestra el protocolo de emergencia. No contacta automáticamente con Salvamento Marítimo: llama siempre al 112.",
    sosBtn: "Activar SOS real",
    sosConfirmTitle: "Confirmar activación del SOS",
    sosConfirmDesc:
      "Vas a registrar un aviso SOS real. Si estás en una emergencia, llama primero al 112. Puedes cancelarlo si fue un error.",
    sosName: "Nombre / tripulación (opcional)",
    sosNamePh: "Ej.: Antía · K1",
    sosBoat: "Embarcación (opcional)",
    sosBoatPh: "Ej.: K1-Nelo-07",
    sosConfirmBtn: "Sí, activar SOS",
    sosBack: "Volver",
    sosActiveHeading: "SOS ACTIVADO",
    sosActiveNote: "Aviso registrado en el registro del club. NO contacta automáticamente con Salvamento Marítimo: llama al 112 ahora.",
    sosRegisteredAt: "Registrado a las",
    sosCoords: "Posición",
    sosCoordsNone: "no disponible (permiso denegado o GPS sin señal)",
    sosZone: "Zona",
    sosCall112: "Llamar 112 (Emergencias)",
    sosCallSalvamento: "Salvamento Marítimo 900 202 202",
    sosCancel: "Cancelar aviso (fue un error)",
    sosCancelling: "Cancelando…",
    sosCancelled: "Aviso SOS cancelado.",
    sosError: "No se pudo registrar el SOS.",
    sosOffline: "Sin conexión: el SOS NO se pudo registrar. Llama al 112 inmediatamente.",
    sosCancelError: "No se pudo cancelar el SOS.",
    sosProtocol1: "Mantén la calma y permanece junto a la embarcación.",
    sosProtocol2: "Activa el chaleco y el silbato o luz si los llevas.",
    sosProtocol3: "Indica posición, rumbo y número de personas al 112.",
    infoTitle: "Cómo funciona",
    infoP1: "El check-out solo se puede hacer desde este dispositivo mediante un código de cierre que no se muestra en el listado público.",
    infoP2: "Si pierdes la conexión, las salidas se guardan en cola y se envían automáticamente al volver a internet. El IPS y el SOS nunca usan datos en caché.",
    infoP3: "El IPS es orientativo y no sustituye los avisos oficiales (AEMET/MeteoGalicia) ni la decisión del patrón.",
    srIpsNow: "Nivel IPS actual de la zona seleccionada",
  },
  en: {
    kicker: "Module 3 · Water safety · v3.0",
    title: "Water safety and control",
    desc: "Real outings recorded with check-in/out, live-weather Departure Hazard Index (IPS) and SOS protocol. Safety is the absolute priority.",
    linkBeacons: "GPS beacons & hazard zones",
    btnCheckin: "Check-in / Check-out",
    btnSos: "SOS protocol",
    kpiInWater: "Boats on water",
    kpiInWaterNote: "Active outings in the last 24 h",
    kpiInWaterNoteEmpty: "No active outings",
    kpiDelays: "Delays detected",
    kpiDelaysOk: "No incidents",
    kpiDelaysWarn: "Needs follow-up",
    kpiZones: "High risk / danger zones",
    kpiZonesNote: "Live IPS · {total} zones",
    kpiZonesNoData: "IPS without data",
    kpiSos: "SOS protocol",
    kpiSosReady: "Ready",
    kpiSosActive: "ACTIVE",
    kpiSosNote: "112 · Salvamento 900 202 202",
    checkinTitle: "Register outing (check-in)",
    formAthlete: "Athlete / crew",
    formAthletePh: "e.g. Antía Gómez",
    formBoat: "Boat (ID/name)",
    formBoatPh: "e.g. K1-Nelo-07",
    formType: "Type",
    formZone: "Zone",
    formEta: "Estimated return time",
    formEtaHint: "Between now and the next 24 h.",
    formContact: "Emergency phone (optional)",
    formContactPh: "+34 600 000 000",
    formSubmit: "Confirm check-in",
    formSending: "Registering…",
    formCancel: "Cancel",
    formNote:
      "We only store the data needed for the safety of the outing. The closing code (check-out) is kept on this device and is not shown to third parties.",
    formIpsNow: "Current zone IPS",
    formIpsBlocked: "Danger (***): activity is suspended. Consider not going out.",
    formIpsHigh: "High risk (**): guided groups only with reinforced measures.",
    formIpsIncomplete: "Incomplete IPS: weather data missing.",
    tableTitle: "Boats on water",
    tableLive: "LIVE",
    tableDesc: "Real outing log (last 24 h). Refreshes every 20 s.",
    persistenceSupabase: "Supabase · real persistence",
    persistenceMemory: "Server memory (demo)",
    tableId: "ID",
    tableAthlete: "Athlete",
    tableBoat: "Boat",
    tableZone: "Zone",
    tableDeparture: "Departure",
    tableEta: "Est. return",
    tableStatus: "Status",
    tableAction: "Action",
    tableEmpty: "No outings recorded in the last 24 hours. Register the first one with the Check-in button.",
    loading: "Loading outings…",
    loadError: "Could not load outings: {msg}",
    statusOnWater: "on water",
    statusOverdue: "overdue",
    statusReturned: "returned",
    checkout: "Check-out",
    checkoutBusy: "Closing…",
    checkoutQueued: "queued",
    closed: "Closed",
    checkoutOther: "Only the device that registered the outing can close it.",
    successCheckin: "Check-in registered: {name} ({boat}) in {zone}. ID {id}. Keep this device to check out.",
    queuedCheckin: "Offline: the outing was saved to the offline queue and will be sent automatically when back online.",
    checkoutDone: "Check-out registered: {name} is back ashore.",
    queuedCheckout: "Offline: the check-out was queued and will be sent automatically when back online.",
    flushDone: "Offline queue sent: {n} operation(s).",
    flushFailed: "Some offline queue operations were rejected ({n}).",
    queuedPending: "You have {n} pending operation(s) in the offline queue. They will be sent when back online.",
    sendNow: "Send now",
    genericError: "The operation could not be completed. Please try again.",
    rateLimited: "Too many requests. Wait a few seconds and try again.",
    sosTitle: "SOS protocol",
    sosDesc:
      "The SOS button logs a real alert with your position (if you allow it) in the club's record and shows the emergency protocol. It does not automatically contact Maritime Rescue: always call 112.",
    sosBtn: "Activate real SOS",
    sosConfirmTitle: "Confirm SOS activation",
    sosConfirmDesc:
      "You are about to log a real SOS alert. If this is an emergency, call 112 first. You can cancel it if it was a mistake.",
    sosName: "Name / crew (optional)",
    sosNamePh: "e.g. Antía · K1",
    sosBoat: "Boat (optional)",
    sosBoatPh: "e.g. K1-Nelo-07",
    sosConfirmBtn: "Yes, activate SOS",
    sosBack: "Back",
    sosActiveHeading: "SOS ACTIVE",
    sosActiveNote: "Alert logged in the club's record. It does NOT automatically contact Maritime Rescue: call 112 now.",
    sosRegisteredAt: "Registered at",
    sosCoords: "Position",
    sosCoordsNone: "unavailable (permission denied or no GPS signal)",
    sosZone: "Zone",
    sosCall112: "Call 112 (Emergency)",
    sosCallSalvamento: "Maritime Rescue 900 202 202",
    sosCancel: "Cancel alert (it was a mistake)",
    sosCancelling: "Cancelling…",
    sosCancelled: "SOS alert cancelled.",
    sosError: "The SOS could not be registered.",
    sosOffline: "Offline: the SOS could NOT be registered. Call 112 immediately.",
    sosCancelError: "The SOS could not be cancelled.",
    sosProtocol1: "Stay calm and stay with the boat.",
    sosProtocol2: "Put on your buoyancy aid and use your whistle or light if you have one.",
    sosProtocol3: "Give your position, heading and number of people to 112.",
    infoTitle: "How it works",
    infoP1: "Check-out can only be done from this device using a closing code that is never shown in the public list.",
    infoP2: "If you lose connection, outings are queued and sent automatically when back online. IPS and SOS never use cached data.",
    infoP3: "The IPS is guidance only and does not replace official warnings (AEMET/MeteoGalicia) or the skipper's decision.",
    srIpsNow: "Current IPS level for the selected zone",
  },
} as const;

type CopyShape = (typeof COPY)["es"];

function tpl(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}

const ZONE_TO_IPS: Record<string, string> = {
  "Ría de Arousa": "arosa",
  "Ría de Vigo": "vigo",
  "Ría de Pontevedra": "pontevedra",
  "Ribeira Sacra - Miño": "ribeira-sacra",
  "Embalse de Verducido": "verducido",
  "Costa da Morte": "costa-morte",
  "Ría de Aldán": "aldan",
  "Bocana de Vigo": "bocana-vigo",
  "Miño - Tui": "mino-tui",
  Fisterra: "fisterra",
};

type BoatType = (typeof BOAT_TYPES)[number];
type ZoneName = (typeof ZONE_NAMES)[number];

type FormState = {
  athleteName: string;
  boatName: string;
  boatType: BoatType;
  zone: ZoneName;
  etaReturnAt: string;
  emergencyContact: string;
};

function toLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function isoNoSeconds(date: Date): string {
  return toLocalInput(date);
}

function makeDefaultForm(): FormState {
  return {
    athleteName: "",
    boatName: "",
    boatType: "K1",
    zone: "Ría de Arousa",
    etaReturnAt: isoNoSeconds(new Date(Date.now() + 2 * 60 * 60 * 1000)),
    emergencyContact: "",
  };
}

type Notice = { tone: "ok" | "warn" | "error"; text: string };

type SosActive = {
  id: string;
  cancelToken: string;
  createdAt: string;
  lat: number | null;
  lon: number | null;
  accuracyM: number | null;
  zone: string | null;
};

function localeTag(locale: string): string {
  return locale === "gl" ? "gl-ES" : locale === "es" ? "es-ES" : "en-GB";
}

function formatClock(iso: string, locale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(localeTag(locale), { hour: "2-digit", minute: "2-digit" }).format(d);
  } catch {
    return iso.slice(11, 16);
  }
}

function formatDayClock(iso: string, locale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(localeTag(locale), { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
  } catch {
    return iso.slice(5, 16).replace("T", " ");
  }
}

function getPosition(timeoutMs = 6000): Promise<{ lat: number; lon: number; accuracy: number } | null> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve(null);
      return;
    }
    try {
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 30000 }
      );
    } catch {
      resolve(null);
    }
  });
}

export default function SeguridadPage() {
  const { settings } = useSettings();
  const locale = settings.locale;
  const copy = COPY[locale] as CopyShape;

  const [checkins, setCheckins] = useState<CheckinDto[]>([]);
  const [loadingCheckins, setLoadingCheckins] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [persistence, setPersistence] = useState<"supabase" | "memory" | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const [showCheckin, setShowCheckin] = useState(false);
  const [form, setForm] = useState<FormState>(makeDefaultForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [tokens, setTokens] = useState<Record<string, string>>({});
  const [checkoutBusy, setCheckoutBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [queuedCount, setQueuedCount] = useState(0);

  const ips = useIps();

  const [sosConfirm, setSosConfirm] = useState(false);
  const [sosBusy, setSosBusy] = useState(false);
  const [sosError, setSosError] = useState<string | null>(null);
  const [sosEvent, setSosEvent] = useState<SosActive | null>(null);
  const [sosName, setSosName] = useState("");
  const [sosBoat, setSosBoat] = useState("");
  const sosPanelRef = useRef<HTMLDivElement>(null);

  const syncingRef = useRef(false);

  const refreshQueueCount = useCallback(() => {
    setQueuedCount(readQueue().length);
  }, []);

  const loadCheckins = useCallback(async () => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setLoadingCheckins(false);
      return;
    }
    try {
      const res = await fetch("/api/checkins", { cache: "no-store" });
      const data = (await res.json().catch(() => null)) as
        | { ok: boolean; checkins?: CheckinDto[]; persistence?: "supabase" | "memory"; serverTime?: string; error?: string }
        | null;
      if (!res.ok || !data?.ok || !Array.isArray(data.checkins)) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      setCheckins(data.checkins);
      if (data.persistence) setPersistence(data.persistence);
      setLastUpdated(new Date().toISOString());
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "network");
    } finally {
      setLoadingCheckins(false);
    }
  }, []);

  // Carga inicial, refresco periódico y eventos de conectividad/cola
  useEffect(() => {
    setTokens(readCheckinTokens());
    refreshQueueCount();
    void loadCheckins();
    try {
      const raw = window.localStorage.getItem(SOS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SosActive>;
        const age = parsed.createdAt ? Date.now() - new Date(parsed.createdAt).getTime() : Infinity;
        if (parsed.id && parsed.cancelToken && parsed.createdAt && age >= 0 && age < 24 * 60 * 60 * 1000) {
          setSosEvent({
            id: parsed.id,
            cancelToken: parsed.cancelToken,
            createdAt: parsed.createdAt,
            lat: typeof parsed.lat === "number" ? parsed.lat : null,
            lon: typeof parsed.lon === "number" ? parsed.lon : null,
            accuracyM: typeof parsed.accuracyM === "number" ? parsed.accuracyM : null,
            zone: typeof parsed.zone === "string" ? parsed.zone : null,
          });
        } else {
          window.localStorage.removeItem(SOS_STORAGE_KEY);
        }
      }
    } catch {
      // almacenamiento local no disponible
    }
    if (readQueue().length > 0 && navigator.onLine) void flushOfflineQueue().finally(refreshQueueCount);

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadCheckins();
    }, 20000);
    const onChanged = () => {
      setTokens(readCheckinTokens());
      refreshQueueCount();
      if (!syncingRef.current) void loadCheckins();
    };
    const onFlushed = (event: Event) => {
      const detail = (event as CustomEvent<{ processed: number; failed: number; remaining: number }>).detail;
      refreshQueueCount();
      setTokens(readCheckinTokens());
      if (detail?.processed) {
        setNotice({ tone: "ok", text: tpl(copy.flushDone, { n: detail.processed }) });
      }
      if (detail?.failed) {
        setNotice({ tone: "warn", text: tpl(copy.flushFailed, { n: detail.failed }) });
      }
    };
    const onOnline = () => {
      void flushOfflineQueue().finally(refreshQueueCount);
      void loadCheckins();
    };
    window.addEventListener(CHECKINS_CHANGED_EVENT, onChanged);
    window.addEventListener(QUEUE_FLUSHED_EVENT, onFlushed);
    window.addEventListener("online", onOnline);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(CHECKINS_CHANGED_EVENT, onChanged);
      window.removeEventListener(QUEUE_FLUSHED_EVENT, onFlushed);
      window.removeEventListener("online", onOnline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadCheckins, refreshQueueCount]);

  useEffect(() => {
    if (sosConfirm && sosPanelRef.current) {
      sosPanelRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [sosConfirm]);

  const enAgua = checkins.filter((c) => c.status === "en_agua" || c.status === "retraso").length;
  const retrasos = checkins.filter((c) => c.status === "retraso").length;

  const ipsZones = useMemo(() => ips.data?.zones ?? [], [ips.data]);
  const riskyZones = ipsZones.filter((z) => z.level >= 2).length;

  const selectedZoneIps = useMemo(() => {
    const id = ZONE_TO_IPS[form.zone];
    return ipsZones.find((z) => z.zone.id === id) ?? null;
  }, [form.zone, ipsZones]);

  function updateToken(id: string, token: string | null) {
    if (token) {
      saveCheckinToken(id, token);
    } else {
      removeCheckinToken(id);
    }
    setTokens(readCheckinTokens());
  }

  async function readError(res: Response, fallback: string): Promise<string> {
    const data = (await res.json().catch(() => null)) as { error?: string; code?: string } | null;
    if (res.status === 429) return copy.rateLimited;
    return data?.error || fallback;
  }

  async function handleCheckIn(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (submitting) return;

    let etaIso: string;
    try {
      etaIso = new Date(form.etaReturnAt).toISOString();
    } catch {
      setFormError(copy.formEtaHint);
      return;
    }
    const candidate = {
      athleteName: form.athleteName,
      boatName: form.boatName,
      boatType: form.boatType,
      zone: form.zone,
      etaReturnAt: etaIso,
      emergencyContact: form.emergencyContact.trim() || undefined,
    };
    const parsed = checkinCreateSchemaClient.safeParse(candidate);
    if (!parsed.success) {
      setFormError(firstIssue(parsed.error));
      return;
    }
    const payload: CreateCheckinInput = parsed.data;

    setSubmitting(true);
    const queueOffline = (): void => {
      enqueueCheckin(payload);
      refreshQueueCount();
      window.dispatchEvent(new Event("piragu:queue-changed"));
      setForm(makeDefaultForm());
      setShowCheckin(false);
      setNotice({ tone: "warn", text: copy.queuedCheckin });
    };

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      queueOffline();
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/checkins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setFormError(await readError(res, copy.genericError));
        return;
      }
      const data = (await res.json()) as { ok: boolean; checkin: CheckinDto; closeToken: string; persisted?: string };
      updateToken(data.checkin.id, data.closeToken);
      setCheckins((prev) => [data.checkin, ...prev.filter((c) => c.id !== data.checkin.id)]);
      if (data.persisted) setPersistence(data.persisted === "supabase" ? "supabase" : "memory");
      setForm(makeDefaultForm());
      setShowCheckin(false);
      setNotice({
        tone: "ok",
        text: tpl(copy.successCheckin, {
          name: data.checkin.athleteName,
          boat: data.checkin.boatName,
          zone: data.checkin.zone,
          id: data.checkin.id.slice(0, 8),
        }),
      });
    } catch {
      // Error de red antes de recibir respuesta: se encola para reintentar.
      queueOffline();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCheckout(row: CheckinDto) {
    const token = tokens[row.id];
    if (!token) {
      setNotice({ tone: "warn", text: copy.checkoutOther });
      return;
    }
    if (checkoutBusy) return;
    setCheckoutBusy(row.id);

    const finishOk = (updated?: Partial<CheckinDto>) => {
      updateToken(row.id, null);
      setCheckins((prev) =>
        prev.map((c) =>
          c.id === row.id
            ? { ...c, ...(updated ?? {}), status: "regresado", checkoutAt: updated?.checkoutAt ?? new Date().toISOString() }
            : c
        )
      );
      setNotice({ tone: "ok", text: tpl(copy.checkoutDone, { name: row.athleteName }) });
    };

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      enqueueCheckout(row.id, token);
      refreshQueueCount();
      window.dispatchEvent(new Event("piragu:queue-changed"));
      setNotice({ tone: "warn", text: copy.queuedCheckout });
      setCheckoutBusy(null);
      return;
    }

    try {
      const res = await fetch("/api/checkins", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, closeToken: token }),
      });
      if (res.ok) {
        const data = (await res.json().catch(() => null)) as { checkin?: CheckinDto } | null;
        finishOk(data?.checkin);
      } else if (res.status === 403 || res.status === 404) {
        updateToken(row.id, null);
        setNotice({ tone: "error", text: await readError(res, copy.genericError) });
        void loadCheckins();
      } else {
        setNotice({ tone: "error", text: await readError(res, copy.genericError) });
      }
    } catch {
      enqueueCheckout(row.id, token);
      refreshQueueCount();
      window.dispatchEvent(new Event("piragu:queue-changed"));
      setNotice({ tone: "warn", text: copy.queuedCheckout });
    } finally {
      setCheckoutBusy(null);
    }
  }

  function openSos() {
    // Prefill con la primera salida activa si existe
    const active = checkins.find((c) => c.status === "en_agua" || c.status === "retraso");
    if (active && !sosName && !sosBoat) {
      setSosName(active.athleteName);
      setSosBoat(active.boatName !== "—" ? active.boatName : "");
    }
    setSosError(null);
    setSosConfirm(true);
    sosPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function activateSos() {
    if (sosBusy) return;
    setSosBusy(true);
    setSosError(null);
    const pos = await getPosition();
    const body = {
      athleteName: sosName.trim() || undefined,
      boatName: sosBoat.trim() || undefined,
      zone: selectedZoneIps?.zone.name[locale] ?? form.zone,
      lat: pos?.lat,
      lon: pos?.lon,
      accuracyM: pos ? Math.round(pos.accuracy) : undefined,
    };
    try {
      const res = await fetch("/api/sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: boolean; id?: string; cancelToken?: string; createdAt?: string; error?: string }
        | null;
      if (!res.ok || !data?.ok || !data.id || !data.cancelToken || !data.createdAt) {
        throw new Error(res.status === 429 ? copy.rateLimited : data?.error || copy.sosError);
      }
      const active: SosActive = {
        id: data.id,
        cancelToken: data.cancelToken,
        createdAt: data.createdAt,
        lat: pos?.lat ?? null,
        lon: pos?.lon ?? null,
        accuracyM: pos ? Math.round(pos.accuracy) : null,
        zone: body.zone ?? null,
      };
      setSosEvent(active);
      setSosConfirm(false);
      try {
        window.localStorage.setItem(SOS_STORAGE_KEY, JSON.stringify(active));
      } catch {
        // sin almacenamiento local
      }
    } catch (err) {
      if (err instanceof TypeError) {
        setSosError(copy.sosOffline);
      } else {
        setSosError(err instanceof Error && err.message ? err.message : copy.sosError);
      }
    } finally {
      setSosBusy(false);
    }
  }

  async function cancelSos() {
    if (!sosEvent || sosBusy) return;
    setSosBusy(true);
    setSosError(null);
    try {
      const res = await fetch("/api/sos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: sosEvent.id, cancelToken: sosEvent.cancelToken }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        throw new Error(res.status === 429 ? copy.rateLimited : data?.error || copy.sosCancelError);
      }
      setSosEvent(null);
      try {
        window.localStorage.removeItem(SOS_STORAGE_KEY);
      } catch {
        // sin almacenamiento local
      }
      setNotice({ tone: "ok", text: copy.sosCancelled });
    } catch (err) {
      setSosError(err instanceof TypeError ? copy.sosOffline : err instanceof Error && err.message ? err.message : copy.sosCancelError);
    } finally {
      setSosBusy(false);
    }
  }

  const etaMin = toLocalInput(new Date());

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-cyan-electric">{copy.kicker}</p>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-white">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
              <Shield size={20} />
            </span>
            {copy.title}
          </h1>
          <p className="mt-2 max-w-3xl text-white/60">{copy.desc}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/balizas"
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/20"
          >
            <MapPin size={16} />
            {copy.linkBeacons}
          </Link>
          <button
            type="button"
            onClick={() => {
              setShowCheckin((v) => !v);
              setFormError(null);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 transition hover:bg-cyan-glow"
          >
            <LogIn size={16} />
            {copy.btnCheckin}
          </button>
          <button
            type="button"
            onClick={openSos}
            className="inline-flex items-center gap-2 rounded-lg bg-rescue px-4 py-2.5 text-sm font-semibold text-ocean-950 shadow-[0_0_20px_rgba(255,107,0,0.25)] transition hover:brightness-110"
          >
            <Siren size={16} />
            {copy.btnSos}
          </button>
        </div>
      </div>

      {/* Notice */}
      {notice && (
        <div
          role="status"
          data-testid="safety-notice"
          className={cn(
            "mb-6 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm",
            notice.tone === "ok" && "border-emerald-400/25 bg-emerald-400/10 text-emerald-100",
            notice.tone === "warn" && "border-amber-400/30 bg-amber-400/10 text-amber-100",
            notice.tone === "error" && "border-rose-400/30 bg-rose-500/10 text-rose-100"
          )}
        >
          <div className="flex items-start gap-2">
            {notice.tone === "ok" ? (
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-300" />
            ) : notice.tone === "warn" ? (
              <WifiOff size={16} className="mt-0.5 shrink-0 text-amber-300" />
            ) : (
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-rose-300" />
            )}
            <p>{notice.text}</p>
          </div>
          <button type="button" onClick={() => setNotice(null)} className="opacity-60 hover:opacity-100" aria-label="Cerrar aviso">
            <X size={16} />
          </button>
        </div>
      )}

      {queuedCount > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          <span className="inline-flex items-center gap-2">
            <WifiOff size={15} className="shrink-0" /> {tpl(copy.queuedPending, { n: queuedCount })}
          </span>
          <button
            type="button"
            onClick={() => void flushOfflineQueue().finally(refreshQueueCount)}
            className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-400/20"
          >
            {copy.sendNow}
          </button>
        </div>
      )}

      {/* KPI strip */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-xs text-white/50">{copy.kpiInWater}</p>
          <p className="mt-1 text-2xl font-bold text-white" data-testid="kpi-in-water">{enAgua}</p>
          <p className="mt-1 text-[11px] text-white/55">{enAgua > 0 ? copy.kpiInWaterNote : copy.kpiInWaterNoteEmpty}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-xs text-white/50">{copy.kpiDelays}</p>
          <p className={cn("mt-1 text-2xl font-bold", retrasos > 0 ? "text-orange-300" : "text-emerald-300")} data-testid="kpi-delays">
            {retrasos}
          </p>
          <p className="mt-1 text-[11px] text-white/55">{retrasos > 0 ? copy.kpiDelaysWarn : copy.kpiDelaysOk}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-xs text-white/50">{copy.kpiZones}</p>
          <p className={cn("mt-1 text-2xl font-bold", ips.data ? (riskyZones > 0 ? "text-orange-300" : "text-emerald-300") : "text-white/55")} data-testid="kpi-zones">
            {ips.data ? riskyZones : "—"}
          </p>
          <p className="mt-1 text-[11px] text-white/55">
            {ips.data ? tpl(copy.kpiZonesNote, { total: ipsZones.length }) : copy.kpiZonesNoData}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
          <p className="text-xs text-white/50">{copy.kpiSos}</p>
          <p className={cn("mt-1 text-2xl font-bold", sosEvent ? "text-rescue" : "text-emerald-300")} data-testid="kpi-sos">
            {sosEvent ? copy.kpiSosActive : copy.kpiSosReady}
          </p>
          <p className="mt-1 text-[11px] text-white/55">{copy.kpiSosNote}</p>
        </div>
      </div>

      {/* IPS real */}
      <div className="mb-8">
        <IpsBoardView ips={ips} variant="full" headingId="ips-heading" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Left column: form + table */}
        <div className="space-y-6 xl:col-span-2">
          {showCheckin && (
            <div className="rounded-2xl border border-cyan-electric/20 bg-ocean-800/60 p-5" data-testid="checkin-form-card">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-semibold text-white">
                  <LogIn size={18} className="text-cyan-electric" /> {copy.checkinTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCheckin(false)}
                  className="text-white/55 hover:text-white"
                  aria-label={copy.formCancel}
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleCheckIn} className="grid gap-3 sm:grid-cols-2" noValidate>
                <label className="text-sm">
                  <span className="text-white/70">{copy.formAthlete}</span>
                  <input
                    name="athleteName"
                    value={form.athleteName}
                    onChange={(e) => setForm({ ...form, athleteName: e.target.value })}
                    maxLength={80}
                    autoComplete="name"
                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50"
                    placeholder={copy.formAthletePh}
                    required
                  />
                </label>
                <label className="text-sm">
                  <span className="text-white/70">{copy.formBoat}</span>
                  <input
                    name="boatName"
                    value={form.boatName}
                    onChange={(e) => setForm({ ...form, boatName: e.target.value })}
                    maxLength={60}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50"
                    placeholder={copy.formBoatPh}
                    required
                  />
                </label>
                <label className="text-sm">
                  <span className="text-white/70">{copy.formType}</span>
                  <select
                    name="boatType"
                    value={form.boatType}
                    onChange={(e) => setForm({ ...form, boatType: e.target.value as BoatType })}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-ocean-900 px-3 py-2 text-white outline-none focus:border-cyan-electric/50"
                  >
                    {BOAT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  <span className="text-white/70">{copy.formZone}</span>
                  <select
                    name="zone"
                    value={form.zone}
                    onChange={(e) => setForm({ ...form, zone: e.target.value as ZoneName })}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-ocean-900 px-3 py-2 text-white outline-none focus:border-cyan-electric/50"
                  >
                    {ZONE_NAMES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  <span className="text-white/70">{copy.formEta}</span>
                  <input
                    type="datetime-local"
                    name="etaReturnAt"
                    min={etaMin}
                    value={form.etaReturnAt}
                    onChange={(e) => setForm({ ...form, etaReturnAt: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50"
                    required
                  />
                  <span className="mt-1 block text-[11px] text-white/55">{copy.formEtaHint}</span>
                </label>
                <label className="text-sm">
                  <span className="text-white/70">{copy.formContact}</span>
                  <input
                    name="emergencyContact"
                    type="tel"
                    inputMode="tel"
                    value={form.emergencyContact}
                    onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                    maxLength={25}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-electric/50"
                    placeholder={copy.formContactPh}
                  />
                </label>

                <div className="sm:col-span-2" aria-live="polite">
                  {selectedZoneIps && (
                    <div
                      className={cn(
                        "flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-xs",
                        selectedZoneIps.level === 3
                          ? "border-rose-400/40 bg-rose-500/15 text-rose-100"
                          : selectedZoneIps.level === 2
                          ? "border-orange-400/40 bg-orange-500/15 text-orange-100"
                          : "border-amber-400/30 bg-amber-400/10 text-amber-100"
                      )}
                      data-testid="form-zone-ips"
                    >
                      <CloudSun size={13} className="shrink-0" />
                      <span className="font-semibold">{copy.formIpsNow}:</span>
                      <span className="font-mono font-bold tracking-tight">
                        {selectedZoneIps.level === 1 ? "*" : selectedZoneIps.level === 2 ? "**" : "***"}
                      </span>
                      <span>
                        {selectedZoneIps.level === 3
                          ? copy.formIpsBlocked
                          : selectedZoneIps.level === 2
                          ? copy.formIpsHigh
                          : selectedZoneIps.incomplete
                          ? copy.formIpsIncomplete
                          : ""}
                      </span>
                    </div>
                  )}
                  {formError && (
                    <p className="mt-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100" role="alert" data-testid="checkin-error">
                      {formError}
                    </p>
                  )}
                </div>

                <div className="flex items-end gap-2 sm:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 transition hover:bg-cyan-glow disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting && <Loader2 size={14} className="animate-spin" />}
                    {submitting ? copy.formSending : copy.formSubmit}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCheckin(false)}
                    className="rounded-lg border border-white/15 px-4 py-2.5 text-sm text-white/70 transition hover:bg-white/5 hover:text-white"
                  >
                    {copy.formCancel}
                  </button>
                </div>
              </form>
              <p className="mt-3 text-[11px] text-white/55">{copy.formNote}</p>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-ocean-800/40">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="flex items-center gap-2 font-semibold text-white">
                  <Radio size={18} className="text-emerald-300" /> {copy.tableTitle}
                </h2>
                <p className="mt-0.5 text-xs text-white/55">{copy.tableDesc}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {persistence && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px]",
                      persistence === "supabase"
                        ? "border-cyan-electric/25 bg-cyan-electric/10 text-cyan-electric"
                        : "border-amber-400/25 bg-amber-400/10 text-amber-200"
                    )}
                    data-testid="persistence-chip"
                  >
                    <Database size={11} />
                    {persistence === "supabase" ? copy.persistenceSupabase : copy.persistenceMemory}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  {copy.tableLive}
                </span>
              </div>
            </div>

            {loadError && (
              <div className="border-b border-amber-400/20 bg-amber-400/10 px-4 py-2 text-xs text-amber-100">
                {tpl(copy.loadError, { msg: loadError })}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="checkins-table">
                <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-white/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">{copy.tableId}</th>
                    <th className="px-4 py-3 text-left font-medium">{copy.tableAthlete}</th>
                    <th className="px-4 py-3 text-left font-medium">{copy.tableBoat}</th>
                    <th className="px-4 py-3 text-left font-medium">{copy.tableZone}</th>
                    <th className="px-4 py-3 text-left font-medium">{copy.tableDeparture}</th>
                    <th className="px-4 py-3 text-left font-medium">{copy.tableEta}</th>
                    <th className="px-4 py-3 text-left font-medium">{copy.tableStatus}</th>
                    <th className="px-4 py-3 text-left font-medium">{copy.tableAction}</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingCheckins && checkins.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-white/50">
                        <span className="inline-flex items-center gap-2">
                          <Loader2 size={14} className="animate-spin" /> {copy.loading}
                        </span>
                      </td>
                    </tr>
                  )}
                  {!loadingCheckins && checkins.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-sm text-white/50" data-testid="checkins-empty">
                        {copy.tableEmpty}
                      </td>
                    </tr>
                  )}
                  {checkins.map((r) => {
                    const canClose = Boolean(tokens[r.id]);
                    return (
                      <tr key={r.id} className="border-t border-white/5 hover:bg-white/[0.02]" data-testid="checkin-row" data-status={r.status}>
                        <td className="px-4 py-3 font-mono text-xs text-white/50">{r.id.slice(0, 8)}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-white">{r.athleteName}</div>
                        </td>
                        <td className="px-4 py-3 text-white/80">
                          {r.boatName} {r.boatType && <span className="text-white/55">({r.boatType})</span>}
                        </td>
                        <td className="px-4 py-3 text-white/70">{r.zone}</td>
                        <td className="px-4 py-3 text-white/70">
                          <span className="inline-flex items-center gap-1" title={formatDayClock(r.departureAt, locale)}>
                            <Clock size={12} className="text-white/55" />
                            {formatClock(r.departureAt, locale)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-white/70">{r.etaReturnAt ? formatClock(r.etaReturnAt, locale) : "—"}</td>
                        <td className="px-4 py-3">
                          <WaterStatusBadge status={r.status} copy={copy} />
                        </td>
                        <td className="px-4 py-3">
                          {r.status !== "regresado" ? (
                            canClose ? (
                              <button
                                type="button"
                                onClick={() => void handleCheckout(r)}
                                disabled={checkoutBusy === r.id}
                                data-testid="checkout-btn"
                                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] text-white/80 transition hover:border-cyan-electric/30 hover:text-cyan-electric disabled:opacity-50"
                              >
                                {checkoutBusy === r.id ? <Loader2 size={12} className="animate-spin" /> : <LogOut size={12} />}
                                {checkoutBusy === r.id ? copy.checkoutBusy : copy.checkout}
                              </button>
                            ) : (
                              <span
                                className="inline-flex items-center gap-1 text-[11px] text-white/55"
                                title={copy.checkoutOther}
                              >
                                <Lock size={11} /> {copy.checkoutOther}
                              </span>
                            )
                          ) : (
                            <span className="text-[11px] text-white/55">{copy.closed}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {lastUpdated && (
              <p className="border-t border-white/5 px-5 py-2 text-[11px] text-white/55">
                {copy.tableDesc} · {formatClock(lastUpdated, locale)}
              </p>
            )}
          </div>
        </div>

        {/* Right column: SOS + info */}
        <div className="space-y-6">
          <div
            ref={sosPanelRef}
            data-testid="sos-panel"
            className={cn(
              "rounded-2xl border p-5",
              sosEvent ? "border-rescue/50 bg-rescue/10" : "border-white/10 bg-ocean-800/40"
            )}
          >
            <div className="mb-3 flex items-center gap-2">
              <Siren size={18} className={sosEvent ? "text-rescue" : "text-white/60"} />
              <h2 className="font-semibold text-white">{copy.sosTitle}</h2>
            </div>

            {/* Contactos siempre visibles */}
            <div className="mb-3 space-y-2 text-sm">
              <a href="tel:112" className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white hover:bg-white/10">
                <Phone size={14} className="text-rescue" /> {copy.sosCall112}
              </a>
              <a href="tel:900202202" className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white hover:bg-white/10">
                <Phone size={14} className="text-rescue" /> {copy.sosCallSalvamento}
              </a>
            </div>

            {sosEvent ? (
              <div className="space-y-3" data-testid="sos-active">
                <div className="rounded-lg border border-rescue/40 bg-rescue/20 p-3 text-sm text-orange-50" role="alert">
                  <p className="mb-1 font-semibold text-rescue">{copy.sosActiveHeading}</p>
                  <p className="text-xs leading-relaxed">{copy.sosActiveNote}</p>
                  <dl className="mt-2 space-y-1 text-xs">
                    <div>
                      <dt className="inline text-orange-100/70">{copy.sosRegisteredAt}: </dt>
                      <dd className="inline font-mono">{formatClock(sosEvent.createdAt, locale)}</dd>
                    </div>
                    <div>
                      <dt className="inline text-orange-100/70">{copy.sosCoords}: </dt>
                      <dd className="inline font-mono">
                        {sosEvent.lat != null && sosEvent.lon != null
                          ? `${sosEvent.lat.toFixed(5)}°, ${sosEvent.lon.toFixed(5)}°${sosEvent.accuracyM != null ? ` (±${sosEvent.accuracyM} m)` : ""}`
                          : copy.sosCoordsNone}
                      </dd>
                    </div>
                    {sosEvent.zone && (
                      <div>
                        <dt className="inline text-orange-100/70">{copy.sosZone}: </dt>
                        <dd className="inline">{sosEvent.zone}</dd>
                      </div>
                    )}
                  </dl>
                </div>
                {sosError && <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">{sosError}</p>}
                <button
                  type="button"
                  onClick={() => void cancelSos()}
                  disabled={sosBusy}
                  data-testid="sos-cancel-btn"
                  className="w-full rounded-lg border border-white/20 px-3 py-2 text-sm text-white/80 hover:bg-white/5 disabled:opacity-50"
                >
                  {sosBusy ? copy.sosCancelling : copy.sosCancel}
                </button>
              </div>
            ) : sosConfirm ? (
              <div className="space-y-3" data-testid="sos-confirm">
                <div className="rounded-lg border border-rescue/40 bg-rescue/15 p-3 text-sm text-orange-50">
                  <p className="font-semibold text-orange-200">{copy.sosConfirmTitle}</p>
                  <p className="mt-1 text-xs leading-relaxed text-orange-100/85">{copy.sosConfirmDesc}</p>
                </div>
                <label className="block text-xs text-white/70">
                  {copy.sosName}
                  <input
                    value={sosName}
                    onChange={(e) => setSosName(e.target.value)}
                    maxLength={80}
                    placeholder={copy.sosNamePh}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-electric/50"
                  />
                </label>
                <label className="block text-xs text-white/70">
                  {copy.sosBoat}
                  <input
                    value={sosBoat}
                    onChange={(e) => setSosBoat(e.target.value)}
                    maxLength={60}
                    placeholder={copy.sosBoatPh}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-electric/50"
                  />
                </label>
                {sosError && (
                  <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100" role="alert" data-testid="sos-error">
                    {sosError}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void activateSos()}
                    disabled={sosBusy}
                    data-testid="sos-confirm-btn"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-rescue px-3 py-2.5 text-sm font-semibold text-ocean-950 transition hover:brightness-110 disabled:opacity-50"
                  >
                    {sosBusy && <Loader2 size={14} className="animate-spin" />}
                    {copy.sosConfirmBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSosConfirm(false)}
                    disabled={sosBusy}
                    className="rounded-lg border border-white/15 px-3 py-2.5 text-sm text-white/70 hover:bg-white/5"
                  >
                    {copy.sosBack}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-white/60">
                <p className="text-xs leading-relaxed">{copy.sosDesc}</p>
                <ul className="list-disc space-y-1 pl-4 text-xs text-white/55">
                  <li>{copy.sosProtocol1}</li>
                  <li>{copy.sosProtocol2}</li>
                  <li>{copy.sosProtocol3}</li>
                </ul>
                {sosError && (
                  <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100" role="alert" data-testid="sos-error">
                    {sosError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={openSos}
                  data-testid="sos-open-btn"
                  className="w-full rounded-lg bg-rescue px-3 py-2.5 text-sm font-semibold text-ocean-950 transition hover:brightness-110"
                >
                  {copy.sosBtn}
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5">
            <div className="mb-2 flex items-center gap-2">
              <Info size={16} className="text-cyan-electric" />
              <h2 className="text-sm font-semibold text-white">{copy.infoTitle}</h2>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-white/55">
              <li>{copy.infoP1}</li>
              <li>{copy.infoP2}</li>
              <li>{copy.infoP3}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function WaterStatusBadge({ status, copy }: { status: CheckinStatus; copy: CopyShape }) {
  const styles: Record<CheckinStatus, string> = {
    en_agua: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    retraso: "border-rescue/30 bg-rescue/10 text-orange-300",
    regresado: "border-white/10 bg-white/10 text-white/60",
  };
  const labels: Record<CheckinStatus, string> = {
    en_agua: copy.statusOnWater,
    retraso: copy.statusOverdue,
    regresado: copy.statusReturned,
  };
  return (
    <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium", styles[status])}>
      {labels[status]}
    </span>
  );
}
