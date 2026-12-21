import Link from "next/link";
import { Waves, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ocean-950/60">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 text-white">
              <Waves className="text-cyan-electric" size={20} />
              <span className="font-bold">PIRAGU <span className="text-cyan-electric">AI</span> 360</span>
            </div>
            <p className="mt-3 text-sm text-white/60 leading-relaxed">
              Plataforma agéntica de innovación para a Federación Galega de Piragüismo
              e o programa Business Factory Sport (BFSport). v3.0 con seguridade real na auga (IPS, check-in/out,
              SOS), reservas de turismo náutico, directorio, galería e balizas GPS.
            </p>
            <p className="mt-4 text-xs text-white/40">
              Galicia · Piragüismo · IA aplicada
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Módulos</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/rendimiento" className="hover:text-cyan-electric transition">Rendimiento</Link></li>
              <li><Link href="/clubes" className="hover:text-cyan-electric transition">Clubes</Link></li>
              <li><Link href="/seguridad" className="hover:text-cyan-electric transition">Seguridad</Link></li>
              <li><Link href="/inventario" className="hover:text-cyan-electric transition">Inventario</Link></li>
              <li><Link href="/turismo" className="hover:text-cyan-electric transition">Turismo</Link></li>
              <li><Link href="/balizas" className="hover:text-cyan-electric transition">Balizas GPS</Link></li>
              <li><Link href="/directorio" className="hover:text-cyan-electric transition">Directorio</Link></li>
              <li><Link href="/galeria" className="hover:text-cyan-electric transition">Galería</Link></li>
              <li><Link href="/contacto" className="hover:text-cyan-electric transition">Contacto</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Contacto FEGAPI</h4>
            <ul className="space-y-3 text-sm text-white/60">
              <li className="flex gap-2"><MapPin size={14} className="text-cyan-electric shrink-0 mt-0.5" /><span>Rúa Gavián, s/n · Verducido<br/>36151 Pontevedra</span></li>
              <li className="flex gap-2"><Phone size={14} className="text-cyan-electric shrink-0 mt-0.5" /><a href="tel:+34986842106" className="hover:text-cyan-electric transition">+34 986 84 21 06</a></li>
              <li className="flex gap-2"><Mail size={14} className="text-cyan-electric shrink-0 mt-0.5" /><a href="mailto:kayak-canoa@fegapi.org" className="hover:text-cyan-electric transition">kayak-canoa@fegapi.org</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Legal</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/legal" className="hover:text-cyan-electric transition">Aviso legal</Link></li>
              <li><Link href="/privacidad" className="hover:text-cyan-electric transition">Política de privacidad</Link></li>
              <li><Link href="/cookies" className="hover:text-cyan-electric transition">Política de cookies</Link></li>
              <li><Link href="/login" className="hover:text-cyan-electric transition">Acceso / Rexistro</Link></li>
              <li><a href="https://www.fegapi.es" target="_blank" rel="noreferrer" className="hover:text-cyan-electric transition">fegapi.es</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/40">
          <div>
            <p>© {new Date().getFullYear()} PIRAGU AI 360 · Federación Galega de Piragüismo (FEGAPI) / BFSport. Todos los derechos reservados.</p>
            <p className="mt-1 text-white/35">Desarrollado por <span className="text-cyan-electric/80 font-medium">CHESS AI AGENCY</span></p>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/legal" className="hover:text-white/70 transition">Términos legales</Link>
            <Link href="/privacidad" className="hover:text-white/70 transition">Privacidad</Link>
            <Link href="/cookies" className="hover:text-white/70 transition">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
