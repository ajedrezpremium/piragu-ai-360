export const metadata = { title: "Política de privacidad | PIRAGU AI 360" };

export default function PrivacidadPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">Legal</p>
      <h1 className="text-3xl font-bold text-white mb-6">Política de privacidad</h1>
      <div className="space-y-6 text-sm text-white/75 leading-relaxed">
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Responsable</h2>
          <p>Federación Galega de Piragüismo (FEGAPI), NIF G36040764, Rúa Gavián s/n, 36151 Verducido (Pontevedra). Contacto: <a className="text-cyan-electric hover:underline" href="mailto:kayak-canoa@fegapi.org">kayak-canoa@fegapi.org</a>.</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Datos que se tratan</h2>
          <p>En esta demo v1.0, los datos introducidos en formularios (contacto, reservas, check-ins, incidencias) se usan únicamente para la funcionalidad demostrativa. El chat puede almacenar mensajes en tu navegador (localStorage) para persistencia local. Si se configura Supabase, los datos podrán almacenarse en la base de datos del proyecto.</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Finalidad</h2>
          <p>Gestionar consultas, solicitudes de reserva, registro de seguridad y funcionamiento del asistente PIRAGU AI. No se ceden datos a terceros salvo obligación legal o proveedores necesarios para el servicio (hosting, base de datos, IA) bajo sus propias políticas.</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Derechos</h2>
          <p>Puedes ejercer derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad contactando con <a className="text-cyan-electric hover:underline" href="mailto:kayak-canoa@fegapi.org">kayak-canoa@fegapi.org</a>.</p>
        </section>
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-white font-semibold mb-2">Conservación</h2>
          <p>Los datos se conservan el tiempo necesario para la finalidad indicada o hasta que solicites su supresión. Los datos de demo/localStorage permanecen en tu dispositivo hasta que los borres.</p>
        </section>
      </div>
    </div>
  );
}
