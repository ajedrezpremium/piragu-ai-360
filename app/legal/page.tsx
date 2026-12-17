export const metadata = { title: "Aviso legal | PIRAGU AI 360" };

export default function LegalPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">Legal</p>
      <h1 className="text-3xl font-bold text-white mb-6">Aviso legal</h1>
      <div className="space-y-6 text-sm text-white/75 leading-relaxed">
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Titularidad</h2>
          <p>Este sitio web es una demo (v1.0) de la plataforma <strong className="text-white">PIRAGU AI 360</strong>, desarrollada en el marco del programa Business Factory Sport (BFSport) para la Federación Galega de Piragüismo (FEGAPI).</p>
          <p className="mt-2">Federación Galega de Piragüismo · NIF G36040764<br/>Rúa Gavián, s/n, Encoro de Pontillón de Castro, 36151 Verducido (Pontevedra)<br/>Email: <a className="text-cyan-electric hover:underline" href="mailto:kayak-canoa@fegapi.org">kayak-canoa@fegapi.org</a> · Tel: <a className="text-cyan-electric hover:underline" href="tel:+34986842106">+34 986 84 21 06</a></p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Objeto</h2>
          <p>La plataforma ofrece información y herramientas demostrativas para la gestión deportiva, seguridad, inventario, rendimiento y turismo náutico relacionados con el piragüismo en Galicia.</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Uso del sitio</h2>
          <p>El usuario se compromete a hacer un uso adecuado de los contenidos y servicios. La información meteorológica y de seguridad mostrada en esta demo es simulada y no debe utilizarse para la toma de decisiones reales en el agua. Consulte siempre fuentes oficiales (MeteoGalicia, Salvamento Marítimo 112).</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Propiedad intelectual</h2>
          <p>Los contenidos, diseño y código de la demo pertenecen a sus respectivos titulares. Queda prohibida su reproducción con fines comerciales sin autorización.</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Responsabilidad</h2>
          <p>La demo se proporciona “tal cual” con fines informativos y de validación de producto. No se garantiza la disponibilidad continua ni la exactitud de los datos simulados.</p>
        </section>
      </div>
    </div>
  );
}
