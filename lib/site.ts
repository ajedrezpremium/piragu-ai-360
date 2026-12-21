/** URL pública canónica del sitio (para metadata, sitemap, robots y enlaces de pago). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://piragu-ai-360.vercel.app"
)
  .trim()
  .replace(/\/$/, "");

export const SITE_NAME = "PIRAGU AI 360";
