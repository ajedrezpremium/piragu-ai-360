import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: Array<{ path: string; priority: number; freq: "daily" | "weekly" | "monthly" | "yearly" }> = [
    { path: "/", priority: 1, freq: "weekly" },
    { path: "/seguridad", priority: 0.9, freq: "daily" },
    { path: "/balizas", priority: 0.9, freq: "daily" },
    { path: "/turismo", priority: 0.9, freq: "weekly" },
    { path: "/directorio", priority: 0.8, freq: "weekly" },
    { path: "/dashboard", priority: 0.7, freq: "weekly" },
    { path: "/rendimiento", priority: 0.7, freq: "weekly" },
    { path: "/clubes", priority: 0.7, freq: "weekly" },
    { path: "/inventario", priority: 0.6, freq: "monthly" },
    { path: "/galeria", priority: 0.6, freq: "monthly" },
    { path: "/contacto", priority: 0.5, freq: "monthly" },
    { path: "/legal", priority: 0.2, freq: "yearly" },
    { path: "/privacidad", priority: 0.2, freq: "yearly" },
    { path: "/cookies", priority: 0.2, freq: "yearly" },
  ];
  return routes.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}
