"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, ExternalLink, Globe, Instagram, Facebook } from "lucide-react";
import { useSettings } from "@/components/SettingsProvider";

const COPY = {
  gl: {
    kicker:"Contacto", title:"Falemos", desc:"Contacta coa Federación Galega de Piragüismo (FEGAPI) ou envía unha consulta sobre a plataforma PIRAGU AI 360.",
    formTitle:"Formulario de contacto", formDesc:"Demo: o formulario abre o teu cliente de correo. En produción conéctase a Supabase/Resend.",
    sent:"Preparouse a mensaxe no teu cliente de correo. Se non se abriu, escribe a ", name:"Nome", email:"Email", subject:"Asunto", message:"Mensaxe",
    phName:"O teu nome", phEmail:"tu@email.com", phSubject:"Consulta sobre licenzas / demo / colaboración...", phMsg:"Escribe a túa mensaxe...", send:"Enviar consulta",
    fed:"Federación Galega de Piragüismo (FEGAPI)", addr1:"Rúa Gavián, s/n", addr2:"Encoro de Pontillón de Castro", addr3:"36151 Verducido (Pontevedra), Galicia",
    schedule:"Luns a Venres", hours:"09:00 - 14:30", location:"Ubicación", locationSub:"Encoro de Pontillón de Castro, Verducido (Pontevedra)", openMaps:"Abrir en Google Maps"
  },
  es: {
    kicker:"Contacto", title:"Hablemos", desc:"Contacta con la Federación Galega de Piragüismo (FEGAPI) o envía una consulta sobre la plataforma PIRAGU AI 360.",
    formTitle:"Formulario de contacto", formDesc:"Demo: el formulario abre tu cliente de correo. En producción se conecta a Supabase/Resend.",
    sent:"Se ha preparado el mensaje en tu cliente de correo. Si no se abrió, escribe a ", name:"Nombre", email:"Email", subject:"Asunto", message:"Mensaje",
    phName:"Tu nombre", phEmail:"tu@email.com", phSubject:"Consulta sobre licencias / demo / colaboración...", phMsg:"Escribe tu mensaje...", send:"Enviar consulta",
    fed:"Federación Galega de Piragüismo (FEGAPI)", addr1:"Rúa Gavián, s/n", addr2:"Encoro de Pontillón de Castro", addr3:"36151 Verducido (Pontevedra), Galicia",
    schedule:"Lunes a Viernes", hours:"09:00 - 14:30", location:"Ubicación", locationSub:"Encoro de Pontillón de Castro, Verducido (Pontevedra)", openMaps:"Abrir en Google Maps"
  },
  en: {
    kicker:"Contact", title:"Let's talk", desc:"Contact the Galician Canoeing Federation (FEGAPI) or send an inquiry about the PIRAGU AI 360 platform.",
    formTitle:"Contact form", formDesc:"Demo: the form opens your mail client. In production it connects to Supabase/Resend.",
    sent:"The message was prepared in your mail client. If it didn't open, write to ", name:"Name", email:"Email", subject:"Subject", message:"Message",
    phName:"Your name", phEmail:"you@email.com", phSubject:"Inquiry about licenses / demo / collaboration...", phMsg:"Write your message...", send:"Send inquiry",
    fed:"Galician Canoeing Federation (FEGAPI)", addr1:"Rúa Gavián, s/n", addr2:"Encoro de Pontillón de Castro", addr3:"36151 Verducido (Pontevedra), Galicia",
    schedule:"Monday to Friday", hours:"09:00 - 14:30", location:"Location", locationSub:"Encoro de Pontillón de Castro, Verducido (Pontevedra)", openMaps:"Open in Google Maps"
  },
} as const;

export default function ContactoPage() {
  const { settings } = useSettings();
  const t = COPY[settings.locale];
  const [form, setForm] = useState({ nombre: "", email: "", asunto: "", mensaje: "" });
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`[PIRAGU AI 360] ${form.asunto || "Consulta web"}`);
    const body = encodeURIComponent(`Nombre: ${form.nombre}\nEmail: ${form.email}\n\n${form.mensaje}`);
    window.location.href = `mailto:kayak-canoa@fegapi.org?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-electric mb-2">{t.kicker}</p>
        <h1 className="text-3xl font-bold text-white">{t.title}</h1>
        <p className="mt-2 text-white/60 max-w-2xl">{t.desc}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
          <h2 className="text-lg font-semibold text-white mb-1">{t.formTitle}</h2>
          <p className="text-sm text-white/50 mb-5">{t.formDesc}</p>
          {sent && (
            <div className="mb-4 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
              {t.sent}<a className="underline" href="mailto:kayak-canoa@fegapi.org">kayak-canoa@fegapi.org</a>.
            </div>
          )}
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm"><span className="text-white/70">{t.name}</span><input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-cyan-electric/50" placeholder={t.phName} /></label>
              <label className="text-sm"><span className="text-white/70">{t.email}</span><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-cyan-electric/50" placeholder={t.phEmail} /></label>
            </div>
            <label className="block text-sm"><span className="text-white/70">{t.subject}</span><input required value={form.asunto} onChange={(e) => setForm({ ...form, asunto: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-cyan-electric/50" placeholder={t.phSubject} /></label>
            <label className="block text-sm"><span className="text-white/70">{t.message}</span><textarea required rows={6} value={form.mensaje} onChange={(e) => setForm({ ...form, mensaje: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-cyan-electric/50 resize-y" placeholder={t.phMsg} /></label>
            <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-5 py-2.5 text-sm font-semibold text-ocean-950 hover:bg-cyan-glow transition"><Send size={16} /> {t.send}</button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-white/10 bg-ocean-800/40 p-6">
            <h2 className="text-lg font-semibold text-white mb-4">{t.fed}</h2>
            <div className="space-y-4 text-sm">
              <div className="flex gap-3"><MapPin size={18} className="text-cyan-electric shrink-0 mt-0.5" /><div><p className="text-white">{t.addr1}</p><p className="text-white/65">{t.addr2}</p><p className="text-white/65">{t.addr3}</p></div></div>
              <div className="flex gap-3"><Phone size={18} className="text-cyan-electric shrink-0 mt-0.5" /><div><a href="tel:+34986842106" className="text-white hover:text-cyan-electric transition">+34 986 84 21 06</a><p className="text-white/50 text-xs mt-0.5">Fax: 986 85 11 08</p></div></div>
              <div className="flex gap-3"><Mail size={18} className="text-cyan-electric shrink-0 mt-0.5" /><a href="mailto:kayak-canoa@fegapi.org" className="text-white hover:text-cyan-electric transition">kayak-canoa@fegapi.org</a></div>
              <div className="flex gap-3"><Clock size={18} className="text-cyan-electric shrink-0 mt-0.5" /><div><p className="text-white">{t.schedule}</p><p className="text-white/65">{t.hours}</p></div></div>
              <div className="flex gap-3"><Globe size={18} className="text-cyan-electric shrink-0 mt-0.5" /><a href="https://www.fegapi.es" target="_blank" rel="noreferrer" className="text-white hover:text-cyan-electric transition inline-flex items-center gap-1">www.fegapi.es <ExternalLink size={12} /></a></div>
            </div>
            <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap gap-3">
              <a href="https://www.instagram.com/fegapiraguismo/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/75 hover:text-cyan-electric hover:border-cyan-electric/30"><Instagram size={14} /> @fegapiraguismo</a>
              <a href="https://www.facebook.com/federaciongapi/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/75 hover:text-cyan-electric hover:border-cyan-electric/30"><Facebook size={14} /> Facebook</a>
              <a href="https://twitter.com/federaciongapi" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/75 hover:text-cyan-electric hover:border-cyan-electric/30"><span className="font-bold text-[11px]">X</span> @federaciongapi</a>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-ocean-800/40 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
              <div><h2 className="font-semibold text-white">{t.location}</h2><p className="text-xs text-white/45">{t.locationSub}</p></div>
              <a href="https://www.google.com/maps/search/?api=1&query=Federaci%C3%B3n+Galega+de+Pirag%C3%BCismo+Verducido+Pontevedra" target="_blank" rel="noreferrer" className="text-xs text-cyan-electric hover:underline inline-flex items-center gap-1">{t.openMaps} <ExternalLink size={12} /></a>
            </div>
            <iframe title={t.location} src="https://www.google.com/maps?q=Federaci%C3%B3n+Galega+de+Pirag%C3%BCismo+R%C3%BAa+Gavi%C3%A1n+Verducido+Pontevedra&output=embed" className="w-full h-[320px] border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </div>
    </div>
  );
}
