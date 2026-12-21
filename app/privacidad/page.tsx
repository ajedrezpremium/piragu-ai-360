"use client";
import { useSettings } from "@/components/SettingsProvider";

const COPY = {
  gl: { kicker:"Legal", title:"Política de privacidade", s1t:"Responsable", s1a:"Federación Galega de Piragüismo (FEGAPI), NIF G36040764, Rúa Gavián s/n, 36151 Verducido (Pontevedra). Contacto: kayak-canoa@fegapi.org.", s2t:"Datos tratados", s2a:"Nesta plataforma PIRAGU AI 360 (v3.0), os datos introducidos en formularios (contacto, reservas, check-ins, incidencias) se usan para gestionar consultas, solicitudes de reserva y registros de seguridad. O chat pode almacenar mensaxes no teu navegador (localStorage). Os check-in/check-out, reservas e avisos SOS se almacenan en Supabase, con acceso restringido por RLS. No módulo de balizas, se usas a comprobación de «A miña posición», a localización do navegador procésase só no teu dispositivo e non se envía nin se garda.", s3t:"Finalidade", s3a:"Xestionar consultas, solicitudes de reserva, rexistro de seguridade e funcionamento do asistente PIRAGU AI. Non se ceden datos a terceiros salvo obriga legal ou provedores necesarios (hosting, base de datos, IA).", s4t:"Dereitos", s4a:"Podes exercer dereitos de acceso, rectificación, supresión, oposición, limitación e portabilidade escribindo a kayak-canoa@fegapi.org.", s5t:"Conservación", s5a:"Os datos consérvanse o tempo necesario para a finalidade indicada ou ata que solicites a súa supresión. Os datos locais permanecen no teu dispositivo ata que os borres." },
  es: { kicker:"Legal", title:"Política de privacidad", s1t:"Responsable", s1a:"Federación Galega de Piragüismo (FEGAPI), NIF G36040764, Rúa Gavián s/n, 36151 Verducido (Pontevedra). Contacto: kayak-canoa@fegapi.org.", s2t:"Datos tratados", s2a:"En la plataforma PIRAGU AI 360 (v3.0), los datos introducidos en formularios (contacto, reservas, check-ins, incidencias) se usan para gestionar consultas, solicitudes de reserva y registros de seguridad. El chat puede almacenar mensajes en tu navegador (localStorage). Check-in/check-out, reservas y avisos SOS se almacenan en Supabase, con acceso restringido por RLS. En el módulo de balizas, si usas la comprobación de «Mi posición», la ubicación del navegador se procesa solo en tu dispositivo y no se envía ni se guarda.", s3t:"Finalidad", s3a:"Gestionar consultas, solicitudes de reserva, registro de seguridad y funcionamiento del asistente PIRAGU AI. No se ceden datos a terceros salvo obligación legal o proveedores necesarios (hosting, base de datos, IA).", s4t:"Derechos", s4a:"Puedes ejercer derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a kayak-canoa@fegapi.org.", s5t:"Conservación", s5a:"Los datos se conservan el tiempo necesario para la finalidad indicada o hasta que solicites su supresión. Los datos locales permanecen en tu dispositivo hasta que los borres." },
  en: { kicker:"Legal", title:"Privacy policy", s1t:"Controller", s1a:"Galician Canoeing Federation (FEGAPI), Tax ID G36040764, Rúa Gavián s/n, 36151 Verducido (Pontevedra). Contact: kayak-canoa@fegapi.org.", s2t:"Data processed", s2a:"In the PIRAGU AI 360 (v3.0) platform, data entered in forms (contact, bookings, check-ins, incidents) is used to handle inquiries, booking requests and safety logs. Chat messages may be stored in your browser (localStorage). Check-in/check-out, bookings and SOS alerts are stored in Supabase, with access restricted by RLS. In the beacon module, if you use the «My location» check, the browser location is processed only on your device and is never sent or stored.", s3t:"Purpose", s3a:"To handle inquiries, booking requests, safety logs and PIRAGU AI assistant operation. Data is not shared with third parties except when legally required or with necessary providers (hosting, database, AI).", s4t:"Rights", s4a:"You may exercise access, rectification, erasure, objection, restriction and portability rights by emailing kayak-canoa@fegapi.org.", s5t:"Retention", s5a:"Data is kept for as long as needed for the stated purpose or until you request deletion. Local data remains on your device until you clear it." },
} as const;

export default function PrivacidadPage() {
  const { settings } = useSettings();
  const t = COPY[settings.locale];
  const sections = [[t.s1t,t.s1a],[t.s2t,t.s2a],[t.s3t,t.s3a],[t.s4t,t.s4a],[t.s5t,t.s5a]];
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{t.kicker}</p>
      <h1 className="text-3xl font-bold text-white mb-6">{t.title}</h1>
      <div className="space-y-6 text-sm text-white/75 leading-relaxed">
        {sections.map(([h,p],i)=>(
          <section key={i} className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
            <h2 className="text-white font-semibold mb-2">{h}</h2><p>{p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
