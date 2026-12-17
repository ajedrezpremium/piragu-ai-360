"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Waves } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "./SettingsProvider";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { settings, t } = useSettings();

  const links = [
    { href: "/", label: t("home") },
    { href: "/dashboard", label: t("dashboard") },
    { href: "/rendimiento", label: t("performance") },
    { href: "/clubes", label: t("clubs") },
    { href: "/seguridad", label: t("security") },
    { href: "/inventario", label: t("inventory") },
    { href: "/turismo", label: t("tourism") },
    { href: "/contacto", label: settings.locale === "en" ? "Contact" : "Contacto" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ocean-900/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-electric/15 text-cyan-electric ring-1 ring-cyan-electric/30 group-hover:shadow-glow transition">
            <Waves size={20} />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-wide text-white">
              PIRAGU <span className="text-cyan-electric">AI</span> 360
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/50">
              Fegapiraguismo · BFSport
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm transition",
                  active
                    ? "bg-cyan-electric/10 text-cyan-electric"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {t("demo")}
          </span>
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
        <nav className="lg:hidden border-t border-white/10 bg-ocean-900/95 px-4 py-3">
          <div className="flex flex-col gap-1">
            {links.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm",
                    active
                      ? "bg-cyan-electric/10 text-cyan-electric"
                      : "text-white/80 hover:bg-white/5"
                  )}
                >
                  {l.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
