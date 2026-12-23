import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Auditoría WCAG 2.0/2.1/2.2 niveles A y AA con axe-core sobre las páginas clave.
// Se excluyen las reglas de contraste en modo oscuro decorativo solo si falla visualmente;
// por defecto se exigen todas las reglas wcag2a/wcag2aa/wcag21aa/wcag22aa.

const PAGES: Array<{ path: string; name: string }> = [
  { path: "/", name: "portada" },
  { path: "/seguridad", name: "seguridad" },
  { path: "/turismo", name: "turismo" },
  { path: "/balizas", name: "balizas" },
  { path: "/directorio", name: "directorio" },
  { path: "/galeria", name: "galeria" },
  { path: "/contacto", name: "contacto" },
  { path: "/login", name: "login" },
  { path: "/offline", name: "offline" },
  { path: "/legal", name: "legal" },
  { path: "/privacidad", name: "privacidad" },
  { path: "/cookies", name: "cookies" },
  { path: "/dashboard", name: "dashboard" },
];

for (const p of PAGES) {
  test(`a11y WCAG 2.2 AA · ${p.name}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.addInitScript(() => {
      window.localStorage.setItem("piragu-settings", JSON.stringify({ locale: "es", theme: "dark" }));
    });
    await page.goto(p.path, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1500);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const summary = results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 4).map((n) => n.target.join(" ")),
    }));
    expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
  });
}
