import Link from "next/link";
import { Waves, Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ocean-950/60">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 text-white">
              <Waves className="text-cyan-electric" size={20} />
              <span className="font-bold">PIRAGU <span className="text-cyan-electric">AI</span> 360</span>
            </div>
            <p className="mt-3 max-w-md text-sm text-white/60 leading-relaxed">
              Plataforma agéntica de innovación para a Federación Galega de Piragüismo
              e o programa Business Factory Sport (BFSport). Demo v1.0 gratuita.
            </p>
            <p className="mt-4 text-xs text-white/40">
              Estética náutica de alto rendimiento · Galicia 🌊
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
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Proyecto</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/dashboard" className="hover:text-cyan-electric transition">Dashboard</Link></li>
              <li><span className="text-white/40">Stack: Next.js · Supabase · Vercel</span></li>
              <li><span className="text-white/40">Motor LLM: Groq · Gemini · OpenRouter · Grok</span></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/40">
          <p>© {new Date().getFullYear()} PIRAGU AI 360 · Fegapiraguismo / BFSport · Demo v1.0</p>
          <p className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-cyan-electric" />
            Construido con IA agéntica
          </p>
        </div>
      </div>
    </footer>
  );
}
