import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sin conexión · PIRAGU AI 360",
  robots: { index: false, follow: false },
};

const CSS = `
  .piragu-offline{min-height:60vh;display:flex;align-items:center;justify-content:center;padding:48px 20px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#F0F7FF;text-align:center}
  .piragu-offline__card{max-width:560px;border:1px solid rgba(255,255,255,.12);background:rgba(17,34,64,.7);border-radius:20px;padding:32px 28px}
  .piragu-offline__icon{width:56px;height:56px;margin:0 auto 16px;border-radius:16px;background:rgba(0,212,255,.12);border:1px solid rgba(0,212,255,.3);display:flex;align-items:center;justify-content:center;font-size:28px}
  .piragu-offline h1{font-size:26px;line-height:1.2;margin:0 0 10px;color:#fff}
  .piragu-offline p{margin:8px 0;line-height:1.55;color:rgba(240,247,255,.72);font-size:15px}
  .piragu-offline__warn{margin-top:16px;padding:12px 14px;border-radius:12px;border:1px solid rgba(251,191,36,.35);background:rgba(251,191,36,.1);color:#FDE68A;font-size:13px;text-align:left}
  .piragu-offline__actions{margin-top:22px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
  .piragu-offline__btn{display:inline-block;padding:11px 18px;border-radius:10px;font-weight:600;font-size:14px;text-decoration:none}
  .piragu-offline__btn--primary{background:#00D4FF;color:#050D1A}
  .piragu-offline__btn--ghost{border:1px solid rgba(255,255,255,.2);color:#F0F7FF}
  .piragu-offline__list{margin:14px 0 0;padding-left:18px;text-align:left;color:rgba(240,247,255,.65);font-size:13px;line-height:1.6}
`;

export default function OfflinePage() {
  return (
    <div className="piragu-offline">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="piragu-offline__card">
        <div className="piragu-offline__icon" aria-hidden="true">
          🌊
        </div>
        <h1>Sin conexión</h1>
        <p>
          No hay conexión a internet. Las páginas que ya visitaste siguen disponibles en caché, pero los datos de
          seguridad en vivo no se muestran sin red para no hacerte creer que están actualizados.
        </p>
        <div className="piragu-offline__warn">
          <strong>Antes de salir al agua sin cobertura:</strong> consulta los avisos oficiales de AEMET o MeteoGalicia y
          lleva un medio de comunicación. En una emergencia, llama al <strong>112</strong> o a Salvamento Marítimo{" "}
          <strong>900 202 202</strong>.
        </div>
        <ul className="piragu-offline__list">
          <li>El IPS (Índice de Peligrosidad de Salida) necesita conexión para actualizarse.</li>
          <li>Si haces un check-in sin conexión, se guarda en cola y se envía al recuperar la señal.</li>
          <li>Un aviso SOS necesita conexión para registrarse: si no hay red, llama siempre al 112.</li>
        </ul>
        <div className="piragu-offline__actions">
          <Link href="/" className="piragu-offline__btn piragu-offline__btn--primary">
            Volver al inicio
          </Link>
          <Link href="/seguridad" className="piragu-offline__btn piragu-offline__btn--ghost">
            Ir a Seguridad
          </Link>
        </div>
      </div>
    </div>
  );
}
