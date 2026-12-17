"use client";

import { useState } from "react";
import { Sun, Moon, Globe, Minus, Plus, Share2, X, Link2, Check } from "lucide-react";
import { useSettings, type Locale } from "./SettingsProvider";

const LOCALES: { id: Locale; label: string }[] = [
  { id: "gl", label: "GL" },
  { id: "es", label: "ES" },
  { id: "en", label: "EN" },
];

export function SiteControls() {
  const { settings, toggleTheme, setLocale, incFont, decFont, t } = useSettings();
  const [openShare, setOpenShare] = useState(false);
  const [copied, setCopied] = useState(false);

  const url = typeof window !== "undefined" ? window.location.href : "https://piragu-ai-360.vercel.app";
  const title = "PIRAGU AI 360 - Fegapiraguismo / BFSport";
  const text = "Descubre PIRAGU AI 360, la plataforma agéntica para el piragüismo gallego.";

  async function doShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // fallback to panel
      }
    }
    setOpenShare((v) => !v);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  const shareLinks = [
    { name: "X", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` },
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(text + " " + url)}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  ];

  return (
    <div className="fixed bottom-5 left-5 z-40 flex flex-col items-start gap-2">
      {openShare && (
        <div className="mb-1 w-56 rounded-xl border border-white/10 bg-ocean-900/95 backdrop-blur-md p-3 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-white/80">{t("share")}</span>
            <button onClick={() => setOpenShare(false)} className="text-white/40 hover:text-white"><X size={14} /></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {shareLinks.map((s) => (
              <a key={s.name} href={s.href} target="_blank" rel="noreferrer" className="rounded-md border border-white/10 bg-white/5 px-2 py-2 text-[11px] text-white/75 hover:text-cyan-electric hover:border-cyan-electric/30 text-center">
                {s.name}
              </a>
            ))}
          </div>
          <button onClick={copyLink} className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-md border border-white/10 bg-white/5 px-2 py-2 text-[11px] text-white/75 hover:text-cyan-electric">
            {copied ? <Check size={12} /> : <Link2 size={12} />} {copied ? t("copied") : "Copiar link"}
          </button>
        </div>
      )}

      <div className="flex items-center gap-1 rounded-full border border-white/10 bg-ocean-900/90 backdrop-blur-md p-1.5 shadow-lg">
        <button onClick={toggleTheme} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-cyan-electric transition" title={t("theme")} aria-label={t("theme")}>
          {settings.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div className="h-5 w-px bg-white/10 mx-0.5" />

        <div className="flex items-center gap-0.5 px-1">
          <Globe size={14} className="text-white/40 mr-1" />
          {LOCALES.map((l) => (
            <button
              key={l.id}
              onClick={() => setLocale(l.id)}
              className={`rounded-md px-1.5 py-1 text-[10px] font-semibold transition ${settings.locale === l.id ? "bg-cyan-electric/15 text-cyan-electric" : "text-white/55 hover:text-white"}`}
              aria-label={l.label}
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="h-5 w-px bg-white/10 mx-0.5" />

        <button onClick={decFont} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-cyan-electric transition" title="A-" aria-label="Disminuir tamaño de letra">
          <Minus size={16} />
        </button>
        <span className="text-[10px] text-white/45 w-8 text-center tabular-nums">{Math.round(settings.fontScale * 100)}%</span>
        <button onClick={incFont} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-cyan-electric transition" title="A+" aria-label="Aumentar tamaño de letra">
          <Plus size={16} />
        </button>

        <div className="h-5 w-px bg-white/10 mx-0.5" />

        <button onClick={doShare} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-cyan-electric transition" title={t("share")} aria-label={t("share")}>
          <Share2 size={16} />
        </button>
      </div>
    </div>
  );
}
