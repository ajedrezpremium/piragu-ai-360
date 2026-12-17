export const metadata = { title: "Política de cookies | PIRAGU AI 360" };

export default function CookiesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">Legal</p>
      <h1 className="text-3xl font-bold text-white mb-6">Política de cookies</h1>
      <div className="space-y-6 text-sm text-white/75 leading-relaxed">
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Qué son las cookies</h2>
          <p>Las cookies son pequeños archivos que se almacenan en tu dispositivo. Esta demo también utiliza almacenamiento local del navegador (localStorage) para guardar preferencias y el historial del chat.</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Qué usamos en esta demo</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong className="text-white">Preferencias (localStorage):</strong> tema claro/oscuro, idioma (GL/ES/EN), tamaño de letra, voz TTS y agente seleccionado.</li>
            <li><strong className="text-white">Chat (localStorage):</strong> historial reciente de conversación con PIRAGU AI para persistencia local.</li>
            <li><strong className="text-white">Cookies técnicas:</strong> las estrictamente necesarias para el funcionamiento de la web/hosting (Vercel) cuando aplique.</li>
          </ul>
          <p className="mt-3">En esta demo v1.0 no se utilizan cookies de analítica ni publicidad de terceros por defecto.</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Cómo gestionarlas</h2>
          <p>Puedes borrar o bloquear cookies y datos locales desde la configuración de tu navegador. Si borras el almacenamiento local, se restablecerán las preferencias y el historial del chat.</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Contacto</h2>
          <p>Para dudas sobre privacidad/cookies: <a className="text-cyan-electric hover:underline" href="mailto:kayak-canoa@fegapi.org">kayak-canoa@fegapi.org</a>.</p>
        </section>
      </div>
    </div>
  );
}
