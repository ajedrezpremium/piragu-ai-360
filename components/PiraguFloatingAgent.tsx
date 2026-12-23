"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Loader2, Bot, ChevronDown, Sparkles, Shield, Wrench, Landmark, Compass, Activity, Mic, MicOff, Volume2, VolumeX, Copy, Check, ClipboardPaste, Trash2, Minus, Plus, Share2, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { AGENT_LIST, type AgentId } from "@/lib/agents/prompts";
import { useSettings } from "./SettingsProvider";

type Msg = {
  role: "user" | "assistant";
  content: string;
  agentName?: string;
  provider?: string;
  mode?: string;
  ts?: number;
};

function formatMsgTime(ts: number | undefined, locale: string) {
  if (!ts) return "";
  const lang = locale === "gl" ? "gl-ES" : locale === "es" ? "es-ES" : "en-GB";
  try {
    return new Date(ts).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

const AGENT_ICONS: Record<AgentId, React.ReactNode> = {
  orchestrator: <Bot size={14} />,
  biomec_agent: <Activity size={14} />,
  club_ops_agent: <Landmark size={14} />,
  safety_guardian_agent: <Shield size={14} />,
  fleet_manager_agent: <Wrench size={14} />,
  nautical_tourism_agent: <Compass size={14} />,
};

const QUICK_ACTIONS: Record<string, string[]> = {
  gl: ["Estado das rías hoxe", "Rexistrar saída á auga", "Reportar dano nun K1", "Ruta fácil en Rías Baixas"],
  es: ["Estado de las rías hoy", "Registrar salida al agua", "Reportar daño en K1", "Ruta fácil en Rías Baixas"],
  en: ["Rias status today", "Register water check-in", "Report K1 damage", "Easy route in Rías Baixas"],
};

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function pickVoice(voices: SpeechSynthesisVoice[], locale: string, gender: "female" | "male") {
  const lang = locale === "gl" ? "gl" : locale === "es" ? "es" : "en";
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  const pool = langVoices.length ? langVoices : voices.filter((v) => v.lang.toLowerCase().startsWith("es"));
  const fallback = pool.length ? pool : voices;
  if (!fallback.length) return null;
  // heuristic: names containing common male/female hints
  const femaleHints = ["female", "mujer", "woman", "sabela", "carmela", "helena", "lucia", "monica", "paulina", "zira", "aria", "jenny", "sonia", "google español"];
  const maleHints = ["male", "hombre", "man", "pablo", "jorge", "alvaro", "miguel", "david", "mark", "guy", "raul", "google uk english male"];
  const isFemale = (n: string) => femaleHints.some((h) => n.includes(h));
  const isMale = (n: string) => maleHints.some((h) => n.includes(h));
  const named = fallback.find((v) => {
    const n = v.name.toLowerCase();
    return gender === "female" ? isFemale(n) : isMale(n);
  });
  if (named) return named;
  // fallback: first/second in pool
  if (gender === "male" && fallback.length > 1) return fallback[1];
  return fallback[0];
}

export function PiraguFloatingAgent() {
  const { settings, t, setVoiceGender, setTtsEnabled, incFont, decFont } = useSettings();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [agentId, setAgentId] = useState<AgentId>("orchestrator");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [showAgents, setShowAgents] = useState(false);
  const [listening, setListening] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);
  const [welcomeTs, setWelcomeTs] = useState<number>(() => Date.now());
  const listRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const selectedAgent = AGENT_LIST.find((a) => a.id === agentId) ?? AGENT_LIST[0];
  const welcome: Msg = { role: "assistant", content: t("welcome"), agentName: "PIRAGU AI", mode: "demo", ts: welcomeTs };

  // Load persisted chat
  useEffect(() => {
    try {
      const raw = localStorage.getItem("piragu-chat");
      if (raw) {
        const parsed = JSON.parse(raw) as { agentId?: AgentId; messages?: Msg[] };
        if (parsed.agentId) setAgentId(parsed.agentId);
        if (parsed.messages?.length) { setMessages(parsed.messages); return; }
      }
    } catch {}
    setMessages([welcome]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When locale changes and chat is only welcome, refresh welcome
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === "assistant" && prev[0].agentName === "PIRAGU AI") {
        return [welcome];
      }
      return prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.locale]);

  // Persist chat
  useEffect(() => {
    try {
      localStorage.setItem("piragu-chat", JSON.stringify({ agentId, messages: messages.slice(-30) }));
    } catch {}
  }, [messages, agentId]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, loading, open]);

  function speak(text: string, idx: number) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    if (speakingIdx === idx) { setSpeakingIdx(null); return; }
    const clean = text.replace(/\*\*/g, "").replace(/[🛶📈🏛️🛟🔧🧭⚠️✅🌊📋]/g, "");
    const utter = new SpeechSynthesisUtterance(clean);
    const voices = window.speechSynthesis.getVoices();
    const voice = pickVoice(voices, settings.locale, settings.voiceGender);
    if (voice) utter.voice = voice;
    utter.lang = settings.locale === "gl" ? "gl-ES" : settings.locale === "es" ? "es-ES" : "en-GB";
    utter.rate = 1;
    utter.onend = () => setSpeakingIdx(null);
    utter.onerror = () => setSpeakingIdx(null);
    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utter);
  }

  async function copyText(text: string, idx: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1200);
    } catch {}
  }

  async function pasteFromClipboard() {
    try {
      const txt = await navigator.clipboard.readText();
      if (txt) setInput((v) => (v ? v + " " + txt : txt));
    } catch {}
  }

  function toggleMic() {
    const SR = getSpeechRecognition();
    if (!SR) {
      alert(settings.locale === "en" ? "Speech recognition not supported in this browser." : "Reconocimiento de voz no soportado en este navegador.");
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const rec = new SR();
    recognitionRef.current = rec;
    rec.lang = settings.locale === "gl" ? "gl-ES" : settings.locale === "es" ? "es-ES" : "en-GB";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let transcript = "";
      for (let i = e.resultIndex; i < e.results.length; i++) transcript += e.results[i][0].transcript;
      setInput(transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  }

  async function send(text?: string) {
    const raw = (text ?? input).trim();
    if (!raw || loading) return;
    const msg = raw.slice(0, 2000);
    setInput("");
    const history = messages.filter((m) => m.role === "user" || m.role === "assistant").slice(-8).map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
    const nextMessages: Msg[] = [...messages, { role: "user", content: msg, ts: Date.now() }];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/piragu-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `[Idioma preferido: ${settings.locale.toUpperCase()}] ${msg}`.slice(0, 2000),
          agentId,
          history,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 429) {
        const retry = Number(res.headers.get("Retry-After") || "15");
        const seconds = Number.isFinite(retry) && retry > 0 ? Math.ceil(retry) : 15;
        const rateMsg =
          settings.locale === "en"
            ? `Too many questions in a row. Wait about ${seconds} s and try again.`
            : settings.locale === "gl"
            ? `Demasiadas consultas seguidas. Espera uns ${seconds} s e téntao de novo.`
            : `Demasiadas consultas seguidas. Espera unos ${seconds} s e inténtalo de nuevo.`;
        setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ ${rateMsg}`, agentName: "PIRAGU AI", mode: "error", ts: Date.now() }]);
        return;
      }
      if (!res.ok || !data?.ok) throw new Error(data?.error || "Error");
      const replyMsg: Msg = { role: "assistant", content: data.reply, agentName: data.agent?.name || "PIRAGU AI", provider: data.provider, mode: data.mode, ts: Date.now() };
      setMessages((prev) => [...prev, replyMsg]);
      if (settings.ttsEnabled) {
        // speak the new message (index = nextMessages.length)
        setTimeout(() => speak(replyMsg.content, nextMessages.length), 100);
      }
    } catch (err) {
      const msgErr =
        err instanceof TypeError
          ? settings.locale === "en"
            ? "No connection with the assistant. Check your network and try again."
            : settings.locale === "gl"
            ? "Sen conexión co asistente. Comproba a rede e téntao de novo."
            : "Sin conexión con el asistente. Comprueba la red e inténtalo de nuevo."
          : err instanceof Error && err.message
          ? err.message
          : "Error";
      setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ ${msgErr}`, agentName: "PIRAGU AI", mode: "error", ts: Date.now() }]);
    } finally {
      setLoading(false);
    }
  }

  function handleQuickAction(action: string) {
    const lower = action.toLowerCase();
    if (lower.includes("salida") || lower.includes("rías") || lower.includes("rias") || lower.includes("status")) setAgentId("safety_guardian_agent");
    else if (lower.includes("daño") || lower.includes("dano") || lower.includes("k1") || lower.includes("damage")) setAgentId("fleet_manager_agent");
    else if (lower.includes("ruta") || lower.includes("route")) setAgentId("nautical_tourism_agent");
    void send(action);
  }

  function clearChat() {
    window.speechSynthesis?.cancel();
    setSpeakingIdx(null);
    try { localStorage.removeItem("piragu-chat"); } catch {}
    setWelcomeTs(Date.now());
    setMessages([{ ...welcome, ts: Date.now() }]);
    setClearConfirm(false);
  }

  function toggleFullscreen() {
    setIsFullscreen((v) => !v);
  }

  // Derivado: en pantalla completa solo mientras el widget está abierto (sin efecto de reset).
  const effectiveFullscreen = open && isFullscreen;

  async function shareApp() {
    const url = typeof window !== "undefined" ? window.location.href : "https://piragu-ai-360.vercel.app";
    const title = "PIRAGU AI 360";
    const text = "PIRAGU AI 360 - Plataforma agéntica para Fegapiraguismo / BFSport";
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); return; } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    } catch {}
  }

  const quickActions = QUICK_ACTIONS[settings.locale] || QUICK_ACTIONS.es;

  return (
    <div className={cn("fixed z-50", effectiveFullscreen ? "inset-3 sm:inset-4" : "bottom-5 right-5")}>
      {open && (
        <div className={cn(
          "mb-4 flex flex-col overflow-hidden rounded-2xl border border-cyan-electric/20 bg-ocean-900/95 shadow-2xl shadow-black/40 backdrop-blur-xl",
          isFullscreen && open
            ? "h-full w-full mb-0"
            : "h-[min(720px,calc(100vh-7rem))] w-[min(430px,calc(100vw-2rem))]"
        )}>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-ocean-800 to-ocean-900 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-electric/15 text-cyan-electric ring-1 ring-cyan-electric/30">
                <Bot size={20} />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-ocean-900" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">PIRAGU AI</div>
                <div className="text-[11px] text-cyan-electric/80">{t("agentActive")}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={toggleFullscreen} className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white" title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"} aria-label="Pantalla completa">
                {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
              <button onClick={() => setClearConfirm((v) => !v)} className={cn("rounded-md p-1.5 hover:bg-white/10 hover:text-white", clearConfirm ? "bg-rescue/20 text-rescue" : "text-white/50")} title={t("clearChat")} aria-label={t("clearChat")}><Trash2 size={15} /></button>
              <button onClick={() => { setOpen(false); setIsFullscreen(false); }} className="rounded-md p-1.5 text-white/60 hover:bg-white/10 hover:text-white" aria-label={t("closeAgent")}><X size={18} /></button>
            </div>
          </div>

          {clearConfirm && (
            <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-rescue/10 px-3 py-2">
              <span className="text-[11px] text-white/80">{t("clearChatConfirm")}</span>
              <div className="flex items-center gap-1.5">
                <button onClick={clearChat} className="rounded-md bg-rescue px-2.5 py-1 text-[11px] font-medium text-white hover:opacity-90">{t("clearChatYes")}</button>
                <button onClick={() => setClearConfirm(false)} className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-white/60 hover:text-white">{t("clearChatNo")}</button>
              </div>
            </div>
          )}

          {/* AI transparency notice */}
          <div className="flex items-start gap-1.5 border-b border-white/5 bg-ocean-950/50 px-3 py-1.5 text-[10px] leading-snug text-white/55" data-testid="ai-notice">
            <Shield size={11} className="mt-0.5 shrink-0 text-amber-300/70" />
            <span>{t("aiNotice")}</span>
          </div>

          {/* Agent selector + voice controls */}
          <div className="border-b border-white/10 px-3 py-2 bg-ocean-950/40 space-y-2">
            <div className="relative">
              <button onClick={() => setShowAgents((v) => !v)} className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-white/80 hover:border-cyan-electric/30 transition">
                <span className="flex items-center gap-2">
                  <span className="text-cyan-electric">{AGENT_ICONS[agentId]}</span>
                  <span className="font-medium text-white/90">{selectedAgent.shortName}</span>
                  <span className="text-white/55 hidden sm:inline">· {selectedAgent.department}</span>
                </span>
                <ChevronDown size={14} className={cn("transition", showAgents && "rotate-180")} />
              </button>
              {showAgents && (
                <div className="absolute left-0 right-0 top-full z-10 mt-1 max-h-64 overflow-auto rounded-lg border border-white/10 bg-ocean-800 p-1 shadow-xl">
                  {AGENT_LIST.map((a) => (
                    <button key={a.id} onClick={() => { setAgentId(a.id); setShowAgents(false); }} className={cn("flex w-full items-start gap-2 rounded-md px-2.5 py-2 text-left text-xs hover:bg-white/5", agentId === a.id && "bg-cyan-electric/10 text-cyan-electric")}>
                      <span className="mt-0.5 text-cyan-electric">{AGENT_ICONS[a.id]}</span>
                      <span>
                        <span className="block font-medium text-white/90">{a.name}</span>
                        <span className="block text-white/55">{a.department}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1">
                <span className="text-white/55 mr-1">{t("voice")}:</span>
                <button onClick={() => setVoiceGender("female")} className={cn("rounded px-2 py-1 border", settings.voiceGender === "female" ? "border-cyan-electric/40 bg-cyan-electric/10 text-cyan-electric" : "border-white/10 text-white/50 hover:text-white")}>♀</button>
                <button onClick={() => setVoiceGender("male")} className={cn("rounded px-2 py-1 border", settings.voiceGender === "male" ? "border-cyan-electric/40 bg-cyan-electric/10 text-cyan-electric" : "border-white/10 text-white/50 hover:text-white")}>♂</button>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={decFont} className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/10 text-white/55 hover:text-cyan-electric hover:border-cyan-electric/30" title="A-" aria-label="Reducir texto"><Minus size={12} /></button>
                <button onClick={incFont} className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/10 text-white/55 hover:text-cyan-electric hover:border-cyan-electric/30" title="A+" aria-label="Aumentar texto"><Plus size={12} /></button>
                <button onClick={shareApp} className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/10 text-white/55 hover:text-cyan-electric hover:border-cyan-electric/30" title={t("share")} aria-label={t("share")}>
                  {linkCopied ? <Check size={12} /> : <Share2 size={12} />}
                </button>
                <button onClick={() => setTtsEnabled(!settings.ttsEnabled)} className={cn("inline-flex items-center gap-1 rounded px-2 py-1 border", settings.ttsEnabled ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" : "border-white/10 text-white/50 hover:text-white")}>
                  {settings.ttsEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />} TTS
                </button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap", m.role === "user" ? "bg-cyan-electric text-ocean-950 rounded-br-md" : "bg-white/7 text-white/90 border border-white/10 rounded-bl-md")}>
                  {m.role === "assistant" && m.agentName && (
                    <div className="mb-1.5 flex items-center gap-2 text-[10px] uppercase tracking-wider text-cyan-electric/80">
                      <Sparkles size={10} />
                      <span>{m.agentName}</span>
                      {m.mode === "demo" && <span className="text-white/55">· demo</span>}
                      {m.mode === "live" && m.provider && <span className="text-emerald-400/70">· {m.provider}</span>}
                    </div>
                  )}
                  <MessageContent content={m.content} />
                  {m.role === "user" && m.ts && (
                    <div className="mt-1 text-right text-[9px] text-ocean-950/50">{formatMsgTime(m.ts, settings.locale)}</div>
                  )}
                  {m.role === "assistant" && (
                    <div className="mt-2 flex items-center gap-2 pt-1 border-t border-white/5">
                      <button onClick={() => copyText(m.content, i)} className="inline-flex items-center gap-1 text-[10px] text-white/55 hover:text-cyan-electric transition" title={t("copy")}>
                        {copiedIdx === i ? <Check size={11} /> : <Copy size={11} />} {copiedIdx === i ? t("copied") : t("copy")}
                      </button>
                      <button onClick={() => speak(m.content, i)} className="inline-flex items-center gap-1 text-[10px] text-white/55 hover:text-cyan-electric transition" title={t("listen")}>
                        {speakingIdx === i ? <VolumeX size={11} /> : <Volume2 size={11} />} {speakingIdx === i ? t("stop") : t("listen")}
                      </button>
                      {m.ts && <span className="ml-auto text-[9px] text-white/55">{formatMsgTime(m.ts, settings.locale)}</span>}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md border border-white/10 bg-white/7 px-4 py-3 text-sm text-white/70">
                  <span className="inline-flex items-center gap-2"><Loader2 size={14} className="animate-spin text-cyan-electric" />{t("thinking")}</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="border-t border-white/10 px-3 py-2 bg-ocean-950/30">
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {quickActions.map((qa) => (
                <button key={qa} onClick={() => handleQuickAction(qa)} disabled={loading} className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-white/70 hover:border-cyan-electric/40 hover:text-cyan-electric transition disabled:opacity-50">
                  {qa}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="border-t border-white/10 p-3 bg-ocean-900">
            <form onSubmit={(e) => { e.preventDefault(); void send(); }} className="flex items-end gap-2">
              <div className="flex-1 relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, 2000))}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
                  placeholder={t("writeToPiragu")}
                  rows={1}
                  maxLength={2000}
                  aria-label={t("writeToPiragu")}
                  className="min-h-[42px] max-h-28 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 pr-20 text-sm text-white placeholder:text-white/55 outline-none focus:border-cyan-electric/50 focus:ring-1 focus:ring-cyan-electric/30"
                />
                <div className="absolute right-1.5 bottom-1.5 flex items-center gap-1">
                  <button type="button" onClick={pasteFromClipboard} className="inline-flex h-7 w-7 items-center justify-center rounded-md text-white/55 hover:bg-white/10 hover:text-cyan-electric" title={t("paste")} aria-label={t("paste")}><ClipboardPaste size={14} /></button>
                  <button type="button" onClick={toggleMic} className={cn("inline-flex h-7 w-7 items-center justify-center rounded-md transition", listening ? "bg-rescue/20 text-rescue" : "text-white/55 hover:bg-white/10 hover:text-cyan-electric")} title={t("mic")} aria-label={t("mic")}>
                    {listening ? <MicOff size={14} /> : <Mic size={14} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading || !input.trim()} className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-cyan-electric text-ocean-950 hover:bg-cyan-glow transition disabled:opacity-40 disabled:cursor-not-allowed" aria-label="Enviar">
                <Send size={16} />
              </button>
            </form>
            <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-white/55">
              <span>Groq · OpenRouter · Gemini · Grok</span>
              <span>{input.length > 1800 ? `${input.length}/2000 · ` : ""}{settings.locale.toUpperCase()} · v3.0</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating button */}
      {!isFullscreen && (
        <button onClick={() => setOpen((v) => !v)} className={cn("group relative flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all duration-300", open ? "bg-ocean-800 text-white border border-white/20" : "bg-cyan-electric text-ocean-950 hover:scale-105 shadow-glow")} aria-label={open ? t("closeAgent") : t("openAgent")}>
          {open ? <X size={24} /> : <MessageCircle size={24} />}
          {!open && (<><span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-rescue ring-2 ring-ocean-900" /><span className="absolute inset-0 rounded-full bg-cyan-electric/30 animate-ping opacity-40" /></>)}
          {!open && (<span className="absolute right-full mr-3 whitespace-nowrap rounded-lg bg-ocean-800 border border-white/10 px-3 py-1.5 text-xs text-white/90 opacity-0 shadow-lg group-hover:opacity-100 transition pointer-events-none">{t("askPiragu")}</span>)}
        </button>
      )}
    </div>
  );
}

function MessageContent({ content }: { content: string }) {
  const parts = content.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}
