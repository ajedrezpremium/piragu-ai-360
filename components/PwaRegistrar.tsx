"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, WifiOff, X } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { flushOfflineQueue, queueSize } from "@/lib/client/offline-queue";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

const COPY = {
  gl: {
    offline: "Sen conexión · os datos de seguridade non se actualizan. As saídas novas gárdanse en cola.",
    queued: "cola offline",
    install: "Instalar app",
    installDismiss: "Agora non",
    iosHint: "En iPhone: toca Compartir e logo “Engadir á pantalla de inicio”.",
  },
  es: {
    offline: "Sin conexión · los datos de seguridad no se actualizan. Las salidas nuevas se guardan en cola.",
    queued: "cola offline",
    install: "Instalar app",
    installDismiss: "Ahora no",
    iosHint: "En iPhone: pulsa Compartir y luego “Añadir a pantalla de inicio”.",
  },
  en: {
    offline: "Offline · safety data is not updated. New outings are queued locally.",
    queued: "offline queue",
    install: "Install app",
    installDismiss: "Not now",
    iosHint: "On iPhone: tap Share, then “Add to Home Screen”.",
  },
} as const;

/**
 * Registra el service worker (solo producción), muestra el aviso de sin conexión,
 * envía la analítica agregada de página y ofrece instalar la PWA.
 */
export function PwaRegistrar() {
  const pathname = usePathname();
  const { settings } = useSettings();
  const copy = COPY[settings.locale];
  const [offline, setOffline] = useState(false);
  const [queued, setQueued] = useState(0);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installDismissed, setInstallDismissed] = useState(false);

  const refreshQueue = useCallback(() => setQueued(queueSize()), []);

  // Service worker
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const onLoad = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // El registro puede fallar en contextos no seguros; la app sigue funcionando.
      });
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, []);

  // Estado online/offline + cola
  useEffect(() => {
    const sync = () => {
      const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
      setOffline(isOffline);
      refreshQueue();
    };
    sync();
    const onOnline = () => {
      setOffline(false);
      void flushOfflineQueue().finally(refreshQueue);
    };
    const onOffline = () => setOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("piragu:queue-flushed", refreshQueue as EventListener);
    window.addEventListener("piragu:queue-changed", refreshQueue as EventListener);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("piragu:queue-flushed", refreshQueue as EventListener);
      window.removeEventListener("piragu:queue-changed", refreshQueue as EventListener);
    };
  }, [refreshQueue]);

  // Analítica agregada sin cookies (solo ruta)
  useEffect(() => {
    if (!pathname || pathname === "/offline") return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    const timer = window.setTimeout(() => {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: pathname }),
        keepalive: true,
      }).catch(() => undefined);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  // Instalación PWA
  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstallEvent(null);
      setInstallDismissed(true);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function promptInstall() {
    if (!installEvent) return;
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome !== "accepted") setInstallDismissed(true);
    } catch {
      // prompt no disponible
    } finally {
      setInstallEvent(null);
    }
  }

  return (
    <>
      {offline && (
        <div
          role="status"
          aria-live="polite"
          data-testid="offline-banner"
          className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-2 bg-amber-400 px-3 py-1.5 text-center text-xs font-medium text-ocean-950 shadow-lg"
        >
          <WifiOff size={13} className="shrink-0" />
          <span>
            {copy.offline}
            {queued > 0 ? ` (${queued} ${copy.queued})` : ""}
          </span>
        </div>
      )}

      {installEvent && !installDismissed && !offline && (
        <div className="fixed bottom-24 left-4 z-40 flex items-center gap-2 rounded-xl border border-white/15 bg-ocean-800/95 p-2 shadow-xl backdrop-blur sm:bottom-5 sm:left-5">
          <button
            type="button"
            onClick={() => void promptInstall()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-electric px-3 py-1.5 text-xs font-semibold text-ocean-950 transition hover:bg-cyan-glow"
          >
            <Download size={13} /> {copy.install}
          </button>
          <button
            type="button"
            onClick={() => setInstallDismissed(true)}
            aria-label={copy.installDismiss}
            className="rounded-md p-1 text-white/55 hover:bg-white/10 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      )}
      {!installEvent && !installDismissed && !offline && typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) && (
        <div className="fixed bottom-24 left-4 right-4 z-40 rounded-xl border border-white/15 bg-ocean-800/95 p-3 text-xs text-white/80 shadow-xl backdrop-blur sm:left-5 sm:right-auto sm:max-w-sm">
          <div className="flex items-start justify-between gap-3">
            <p><span className="font-semibold text-white">PWA:</span> {copy.iosHint || "En iPhone: Compartir → Añadir a pantalla de inicio."}</p>
            <button type="button" onClick={() => setInstallDismissed(true)} aria-label={copy.installDismiss} className="rounded-md p-1 text-white/55 hover:bg-white/10 hover:text-white"><X size={14} /></button>
          </div>
        </div>
      )}
    </>
  );
}
