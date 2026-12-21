"use client";
import { useSettings } from "@/components/SettingsProvider";

const COPY = {
  gl: { kicker:"Legal", title:"Política de cookies", s1t:"Que son as cookies", s1a:"As cookies son pequenos ficheiros no teu dispositivo. Esta plataforma tamén usa almacenamento local (localStorage) para gardar preferencias e o historial do chat.", s2t:"En la plataforma", s2b1:"Preferencias (localStorage):", s2a1:" tema claro/escuro, idioma (GL/ES/EN), tamaño de letra, voz TTS e axente seleccionado.", s2b2:"Chat (localStorage):", s2a2:" historial recente de conversa con PIRAGU AI para persistencia local.", s2b3:"Cookies técnicas:", s2a3:" as estritamente necesarias para o funcionamento da web/hosting (Vercel) cando aplique.", s2note:"En esta plataforma no se usan cookies de analítica ni publicidad de terceros. La medición de vistas es agregada, sin cookies (POST /api/analytics).", s3t:"Como xestionalas", s3a:"Podes borrar ou bloquear cookies e datos locais desde a configuración do teu navegador. Se borras o almacenamento local, restablécense as preferencias e o historial do chat.", s4t:"Contacto", s4a:"Para dúbidas sobre privacidade/cookies: kayak-canoa@fegapi.org." },
  es: { kicker:"Legal", title:"Política de cookies", s1t:"Qué son las cookies", s1a:"Las cookies son pequeños archivos en tu dispositivo. Esta plataforma también utiliza almacenamiento local (localStorage) para guardar preferencias y el historial del chat.", s2t:"En la plataforma", s2b1:"Preferencias (localStorage):", s2a1:" tema claro/oscuro, idioma (GL/ES/EN), tamaño de letra, voz TTS y agente seleccionado.", s2b2:"Chat (localStorage):", s2a2:" historial reciente de conversación con PIRAGU AI para persistencia local.", s2b3:"Cookies técnicas:", s2a3:" las estrictamente necesarias para el funcionamiento de la web/hosting (Vercel) cuando aplique.", s2note:"En esta plataforma no se utilizan cookies de analítica ni publicidad de terceros. La medición de vistas es agregada, sin cookies (POST /api/analytics).", s3t:"Cómo gestionarlas", s3a:"Puedes borrar o bloquear cookies y datos locales desde la configuración de tu navegador. Si borras el almacenamiento local, se restablecerán las preferencias y el historial del chat.", s4t:"Contacto", s4a:"Para dudas sobre privacidad/cookies: kayak-canoa@fegapi.org." },
  en: { kicker:"Legal", title:"Cookie policy", s1t:"What cookies are", s1a:"Cookies are small files stored on your device. This platform also uses local storage (localStorage) to save preferences and chat history.", s2t:"What we use on this platform", s2b1:"Preferences (localStorage):", s2a1:" light/dark theme, language (GL/ES/EN), font size, TTS voice and selected agent.", s2b2:"Chat (localStorage):", s2a2:" recent PIRAGU AI conversation history for local persistence.", s2b3:"Technical cookies:", s2a3:" strictly necessary ones for website/hosting operation (Vercel) where applicable.", s2note:"This platform does not use analytics or third-party advertising cookies by default. View counting is aggregate, without cookies (POST /api/analytics).", s3t:"How to manage them", s3a:"You can delete or block cookies and local data from your browser settings. If you clear local storage, preferences and chat history will be reset.", s4t:"Contact", s4a:"For privacy/cookie questions: kayak-canoa@fegapi.org." },
} as const;

export default function CookiesPage() {
  const { settings } = useSettings();
  const t = COPY[settings.locale];
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{t.kicker}</p>
      <h1 className="text-3xl font-bold text-white mb-6">{t.title}</h1>
      <div className="space-y-6 text-sm text-white/75 leading-relaxed">
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6"><h2 className="text-white font-semibold mb-2">{t.s1t}</h2><p>{t.s1a}</p></section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">{t.s2t}</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong className="text-white">{t.s2b1}</strong>{t.s2a1}</li>
            <li><strong className="text-white">{t.s2b2}</strong>{t.s2a2}</li>
            <li><strong className="text-white">{t.s2b3}</strong>{t.s2a3}</li>
          </ul>
          <p className="mt-3">{t.s2note}</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6"><h2 className="text-white font-semibold mb-2">{t.s3t}</h2><p>{t.s3a}</p></section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6"><h2 className="text-white font-semibold mb-2">{t.s4t}</h2><p>{t.s4a}</p></section>
      </div>
    </div>
  );
}
