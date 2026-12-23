"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Waves, Home, LayoutDashboard, Activity, Landmark, Shield, Package, Compass, Mail, Sun, Moon, Globe, BookOpen, Images, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings, type Locale } from "./SettingsProvider";

const LOCALES: { id: Locale; label: string }[] = [
  { id: "gl", label: "GL" },
  { id: "es", label: "ES" },
  { id: "en", label: "EN" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { settings, t, toggleTheme, setLocale } = useSettings();

  const links = [
    { href: "/", label: t("home"), icon: Home },
    { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
    { href: "/rendimiento", label: t("performance"), icon: Activity },
    { href: "/clubes", label: t("clubs"), icon: Landmark },
    { href: "/seguridad", label: t("security"), icon: Shield },
    { href: "/balizas", label: t("beacons"), icon: MapPin },
    { href: "/inventario", label: t("inventory"), icon: Package },
    { href: "/turismo", label: t("tourism"), icon: Compass },
    { href: "/directorio", label: t("directory"), icon: BookOpen },
    { href: "/galeria", label: t("gallery"), icon: Images },
    { href: "/contacto", label: settings.locale === "en" ? "Contact" : "Contacto", icon: Mail },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ocean-900/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 gap-3">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-electric/15 text-cyan-electric ring-1 ring-cyan-electric/30 group-hover:shadow-glow transition">
            <Waves size={20} />
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="text-sm font-bold tracking-wide text-white">
              PIRAGU <span className="text-cyan-electric">AI</span> 360
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/50">
              Fegapiraguismo · BFSport
            </div>
          </div>
        </Link>

        {/* Desktop icon nav */}
        <nav className="hidden lg:flex items-center gap-0.5" aria-label="Navegación principal">
          {links.map((l) => {
            const active = pathname === l.href;
            const Icon = l.icon;
            return (
              <Link
                key={l.href}
                href={l.href}
                title={l.label}
                aria-label={l.label}
                className={cn(
                  "group relative inline-flex h-9 w-9 items-center justify-center rounded-lg transition",
                  active
                    ? "bg-cyan-electric/10 text-cyan-electric ring-1 ring-cyan-electric/20"
                    : "text-white/65 hover:text-white hover:bg-white/5"
                )}
              >
                <Icon size={18} />
                <span className="pointer-events-none absolute top-full mt-2 whitespace-nowrap rounded-md border border-white/10 bg-ocean-800 px-2 py-1 text-[10px] text-white/90 opacity-0 shadow-lg group-hover:opacity-100 transition">
                  {l.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="hidden lg:flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1">
            <Globe size={14} className="text-white/55 mr-1" />
            {LOCALES.map((l) => (
              <button
                key={l.id}
                onClick={() => setLocale(l.id)}
                className={cn(
                  "rounded-md px-2 py-1 text-[10px] font-semibold transition",
                  settings.locale === l.id ? "bg-cyan-electric/15 text-cyan-electric" : "text-white/55 hover:text-white"
                )}
                aria-label={l.label}
                title={l.label}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/75 hover:text-cyan-electric hover:border-cyan-electric/30 transition"
            title={t("theme")}
            aria-label={t("theme")}
          >
            {settings.theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[10px] text-emerald-300 ml-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            v3.0
          </span>
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-semibold text-white/75 transition hover:border-cyan-electric/30 hover:text-cyan-electric"
          >
            {settings.locale === "en" ? "Sign in" : "Acceso"}
          </Link>
        </div>

        <button
          className="lg:hidden inline-flex items-center justify-center rounded-md p-2 text-white/80 hover:bg-white/10"
          onClick={() => setOpen((v) => !v)}
          aria-label="Abrir menú"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-white/10 bg-ocean-900/95 px-4 py-3 space-y-3">
          <nav className="grid grid-cols-4 gap-2">
            {links.map((l) => {
              const active = pathname === l.href;
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-[10px] transition",
                    active ? "bg-cyan-electric/10 text-cyan-electric" : "text-white/70 hover:bg-white/5"
                  )}
                >
                  <Icon size={18} />
                  <span>{l.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1">
              {LOCALES.map((l) => (
                <button key={l.id} onClick={() => setLocale(l.id)} className={cn("rounded-md px-2 py-1 text-[10px] font-semibold", settings.locale === l.id ? "bg-cyan-electric/15 text-cyan-electric" : "text-white/55")}>
                  {l.label}
                </button>
              ))}
            </div>
            <button onClick={toggleTheme} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/75">
              {settings.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
