"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Locale = "gl" | "es" | "en";
export type Theme = "dark" | "light";
export type VoiceGender = "female" | "male";

export type Settings = {
  theme: Theme;
  locale: Locale;
  fontScale: number; // 0.9 - 1.25
  voiceGender: VoiceGender;
  ttsEnabled: boolean;
};

const DEFAULTS: Settings = {
  theme: "dark",
  locale: "gl",
  fontScale: 1,
  voiceGender: "female",
  ttsEnabled: false,
};

type Ctx = {
  settings: Settings;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setLocale: (l: Locale) => void;
  setFontScale: (n: number) => void;
  incFont: () => void;
  decFont: () => void;
  setVoiceGender: (g: VoiceGender) => void;
  setTtsEnabled: (v: boolean) => void;
  t: (key: string) => string;
};

const I18N: Record<Locale, Record<string, string>> = {
  gl: {
    home: "Inicio",
    dashboard: "Panel",
    performance: "Rendemento",
    clubs: "Clubes",
    security: "Seguridade",
    inventory: "Inventario",
    tourism: "Turismo",
    directory: "Directorio",
    gallery: "Galería",
    beacons: "Balizas GPS",
    demo: "v3.0",
    openAgent: "Abrir PIRAGU AI",
    closeAgent: "Pechar PIRAGU AI",
    askPiragu: "PIRAGU AI · Pregúntame",
    writeToPiragu: "Escribe a PIRAGU AI...",
    thinking: "PIRAGU AI está pensando...",
    agentActive: "Asistente agéntico · Fegapiraguismo",
    aiNotice: "Asistente de IA: as respostas poden conter erros e non substitúen os avisos oficiais nin a decisión do patrón.",
    share: "Compartir",
    copied: "Copiado",
    copy: "Copiar",
    paste: "Pegar",
    voice: "Voz",
    listen: "Escoitar",
    stop: "Parar",
    mic: "Micro",
    theme: "Tema",
    language: "Idioma",
    fontSize: "Tamaño letra",
    clearChat: "Borrar conversación",
    clearChatConfirm: "¿Borrar toda a conversación?",
    clearChatYes: "Borrar",
    clearChatNo: "Cancelar",
    welcome: "Ola! Son **PIRAGU AI**, o asistente agéntico de Fegapiraguismo. Podo axudarche con rendemento, clubes, seguridade na auga, inventario, turismo náutico, directorio, galería e balizas GPS. En que che podo axudar?",
  },
  es: {
    home: "Inicio",
    dashboard: "Panel",
    performance: "Rendimiento",
    clubs: "Clubes",
    security: "Seguridad",
    inventory: "Inventario",
    tourism: "Turismo",
    directory: "Directorio",
    gallery: "Galería",
    beacons: "Balizas GPS",
    demo: "v3.0",
    openAgent: "Abrir PIRAGU AI",
    closeAgent: "Cerrar PIRAGU AI",
    askPiragu: "PIRAGU AI · Pregúntame",
    writeToPiragu: "Escribe a PIRAGU AI...",
    thinking: "PIRAGU AI está pensando...",
    agentActive: "Asistente agéntico · Fegapiraguismo",
    aiNotice: "Asistente de IA: las respuestas pueden contener errores y no sustituyen los avisos oficiales ni la decisión del patrón.",
    share: "Compartir",
    copied: "Copiado",
    copy: "Copiar",
    paste: "Pegar",
    voice: "Voz",
    listen: "Escuchar",
    stop: "Parar",
    mic: "Micro",
    theme: "Tema",
    language: "Idioma",
    fontSize: "Tamaño letra",
    clearChat: "Borrar conversación",
    clearChatConfirm: "¿Borrar toda la conversación?",
    clearChatYes: "Borrar",
    clearChatNo: "Cancelar",
    welcome: "¡Hola! Soy **PIRAGU AI**, el asistente agéntico de Fegapiraguismo. Puedo ayudarte con rendimiento, clubes, seguridad en el agua, inventario, turismo náutico, directorio, galería y balizas GPS. ¿En qué puedo ayudarte?",
  },
  en: {
    home: "Home",
    dashboard: "Dashboard",
    performance: "Performance",
    clubs: "Clubs",
    security: "Safety",
    inventory: "Inventory",
    tourism: "Tourism",
    directory: "Directory",
    gallery: "Gallery",
    beacons: "GPS Beacons",
    demo: "v3.0",
    openAgent: "Open PIRAGU AI",
    closeAgent: "Close PIRAGU AI",
    askPiragu: "PIRAGU AI · Ask me",
    writeToPiragu: "Write to PIRAGU AI...",
    thinking: "PIRAGU AI is thinking...",
    agentActive: "Agentic assistant · Fegapiraguismo",
    aiNotice: "AI assistant: answers may contain errors and do not replace official warnings or the skipper's decision.",
    share: "Share",
    copied: "Copied",
    copy: "Copy",
    paste: "Paste",
    voice: "Voice",
    listen: "Listen",
    stop: "Stop",
    mic: "Mic",
    theme: "Theme",
    language: "Language",
    fontSize: "Font size",
    clearChat: "Delete conversation",
    clearChatConfirm: "Delete the whole conversation?",
    clearChatYes: "Delete",
    clearChatNo: "Cancel",
    welcome: "Hi! I'm **PIRAGU AI**, the agentic assistant for Fegapiraguismo. I can help with performance, clubs, water safety, inventory, nautical tourism, directory, gallery and GPS beacons. How can I help you?",
  },
};

const SettingsContext = createContext<Ctx | null>(null);

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("piragu-settings");
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Settings>;
        setSettings({ ...DEFAULTS, ...parsed });
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("piragu-settings", JSON.stringify(settings));
    } catch {}
  }, [settings, hydrated]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.setAttribute("data-theme", settings.theme);
    root.style.setProperty("--font-scale", String(settings.fontScale));
    root.style.fontSize = `${settings.fontScale * 100}%`;
    root.lang = settings.locale === "gl" ? "gl" : settings.locale === "es" ? "es" : "en";
  }, [settings]);

  const value = useMemo<Ctx>(() => ({
    settings,
    setTheme: (theme) => setSettings((s) => ({ ...s, theme })),
    toggleTheme: () => setSettings((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" })),
    setLocale: (locale) => setSettings((s) => ({ ...s, locale })),
    setFontScale: (fontScale) => setSettings((s) => ({ ...s, fontScale: Math.min(1.3, Math.max(0.85, Number(fontScale.toFixed(2)))) })),
    incFont: () => setSettings((s) => ({ ...s, fontScale: Math.min(1.3, Number((s.fontScale + 0.05).toFixed(2))) })),
    decFont: () => setSettings((s) => ({ ...s, fontScale: Math.max(0.85, Number((s.fontScale - 0.05).toFixed(2))) })),
    setVoiceGender: (voiceGender) => setSettings((s) => ({ ...s, voiceGender })),
    setTtsEnabled: (ttsEnabled) => setSettings((s) => ({ ...s, ttsEnabled })),
    t: (key: string) => I18N[settings.locale][key] || I18N.es[key] || key,
  }), [settings]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
