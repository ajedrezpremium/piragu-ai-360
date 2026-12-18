"use client";
import { useSettings } from "@/components/SettingsProvider";

const COPY = {
  gl: { kicker:"Legal", title:"Aviso legal", s1t:"Titularidade", s1a:"Este sitio web é unha demo (v2.0) da plataforma PIRAGU AI 360, desenvolvida no marco do programa Business Factory Sport (BFSport) para a Federación Galega de Piragüismo (FEGAPI).", s2t:"Obxecto", s2a:"A plataforma ofrece información e ferramentas demostrativas para a xestión deportiva, seguridade, inventario, rendemento e turismo náutico relacionados co piragüismo en Galicia, así como un directorio de entidades, unha galería visual e un módulo de balizas GPS con zonas perigosas.", s3t:"Uso do sitio", s3a:"O usuario comprométese a facer un uso adecuado dos contidos e servizos. A información meteorolóxica, de seguridade, as posicións das balizas e o mapa de zonas perigosas mostrados nesta demo son simulados e non deben usarse para decisións reais na auga. Consulta sempre fontes oficiais (MeteoGalicia, 112).", s4t:"Propiedade intelectual", s4a:"Os contidos, deseño e código da demo pertencen aos seus respectivos titulares. Queda prohibida a súa reprodución con fins comerciais sen autorización.", s5t:"Responsabilidade", s5a:"A demo ofrécese “tal cal” con fins informativos e de validación de produto. Non se garante a dispoñibilidade continua nin a exactitude dos datos simulados." },
  es: { kicker:"Legal", title:"Aviso legal", s1t:"Titularidad", s1a:"Este sitio web es una demo (v2.0) de la plataforma PIRAGU AI 360, desarrollada en el marco del programa Business Factory Sport (BFSport) para la Federación Galega de Piragüismo (FEGAPI).", s2t:"Objeto", s2a:"La plataforma ofrece información y herramientas demostrativas para la gestión deportiva, seguridad, inventario, rendimiento y turismo náutico relacionados con el piragüismo en Galicia, así como un directorio de entidades, una galería visual y un módulo de balizas GPS con zonas peligrosas.", s3t:"Uso del sitio", s3a:"El usuario se compromete a hacer un uso adecuado de los contenidos y servicios. La información meteorológica, de seguridad, las posiciones de las balizas y el mapa de zonas peligrosas mostrados en esta demo son simulados y no deben utilizarse para decisiones reales en el agua. Consulta siempre fuentes oficiales (MeteoGalicia, 112).", s4t:"Propiedad intelectual", s4a:"Los contenidos, diseño y código de la demo pertenecen a sus respectivos titulares. Queda prohibida su reproducción con fines comerciales sin autorización.", s5t:"Responsabilidad", s5a:"La demo se proporciona “tal cual” con fines informativos y de validación de producto. No se garantiza la disponibilidad continua ni la exactitud de los datos simulados." },
  en: { kicker:"Legal", title:"Legal notice", s1t:"Ownership", s1a:"This website is a demo (v2.0) of the PIRAGU AI 360 platform, developed under the Business Factory Sport (BFSport) program for the Galician Canoeing Federation (FEGAPI).", s2t:"Purpose", s2a:"The platform provides demo information and tools for sports management, safety, inventory, performance and nautical tourism related to canoeing in Galicia, plus an entity directory, a visual gallery and a GPS beacon module with hazard zones.", s3t:"Use of the site", s3a:"Users agree to use the content and services properly. Weather, safety information, beacon positions and the hazard-zone map shown in this demo are simulated and must not be used for real on-water decisions. Always check official sources (MeteoGalicia, 112).", s4t:"Intellectual property", s4a:"The demo content, design and code belong to their respective owners. Commercial reproduction without authorization is prohibited.", s5t:"Liability", s5a:"The demo is provided “as is” for informational and product-validation purposes. Continuous availability and accuracy of simulated data are not guaranteed." },
} as const;

export default function LegalPage() {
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
            <h2 className="text-white font-semibold mb-2">{h}</h2>
            <p>{p}</p>
            {i===0 && <p className="mt-2">Federación Galega de Piragüismo · NIF G36040764<br/>Rúa Gavián, s/n, Encoro de Pontillón de Castro, 36151 Verducido (Pontevedra)<br/>Email: <a className="text-cyan-electric hover:underline" href="mailto:kayak-canoa@fegapi.org">kayak-canoa@fegapi.org</a> · Tel: <a className="text-cyan-electric hover:underline" href="tel:+34986842106">+34 986 84 21 06</a></p>}
          </section>
        ))}
      </div>
    </div>
  );
}
