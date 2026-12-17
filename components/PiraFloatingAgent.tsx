"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Loader2, Bot, ChevronDown, Sparkles, Shield, Wrench, Landmark, Compass, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { AGENT_LIST, type AgentId } from "@/lib/agents/prompts";

type Msg = {
  role: "user" | "assistant";
  content: string;
  agentName?: string;
  provider?: string;
  mode?: string;
};

const AGENT_ICONS: Record<AgentId, React.ReactNode> = {
  orchestrator: <Bot size={14} />,
  biomec_agent: <Activity size={14} />,
  club_ops_agent: <Landmark size={14} />,
  safety_guardian_agent: <Shield size={14} />,
  fleet_manager_agent: <Wrench size={14} />,
  nautical_tourism_agent: <Compass size={14} />,
};

const QUICK_ACTIONS = [
  "Estado de las rías hoy",
  "Registrar salida al agua",
  "Reportar daño en K1",
  "Ruta fácil en Rías Baixas",
];

const WELCOME: Msg = {
  role: "assistant",
  content:
    "Ola! Son **PIRA AI**, o asistente agéntico de Fegapiraguismo. Podo axudarche con rendemento, clubes, seguridade na auga, inventario e turismo náutico. En que che podo axudar?",
  agentName: "PIRAGU AI",
  mode: "demo",
};

export function PiraFloatingAgent() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [agentId, setAgentId] = useState<AgentId>("orchestrator");
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [showAgents, setShowAgents] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedAgent = AGENT_LIST.find((a) => a.id === agentId) ?? AGENT_LIST[0];

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  async function send(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput("");
    const nextMessages: Msg[] = [...messages, { role: "user", content: msg }];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/pira-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          agentId,
          history: nextMessages
            .filter((m) => m.role === "user" || m.role === "assistant")
            .slice(-8)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Error en el agente");
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          agentName: data.agent?.name || "PIRA AI",
          provider: data.provider,
          mode: data.mode,
        },
      ]);
    } catch (err) {
      const msgErr = err instanceof Error ? err.message : "Error desconocido";
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ No pude responder ahora mismo (${msgErr}). Inténtalo de nuevo.`,
          agentName: "PIRA AI",
          mode: "error",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleQuickAction(action: string) {
    // Pre-route quick actions to a sensible agent for UX
    const lower = action.toLowerCase();
    if (lower.includes("salida") || lower.includes("rías") || lower.includes("rias")) setAgentId("safety_guardian_agent");
    else if (lower.includes("daño") || lower.includes("dano") || lower.includes("k1")) setAgentId("fleet_manager_agent");
    else if (lower.includes("ruta")) setAgentId("nautical_tourism_agent");
    void send(action);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-4 flex h-[min(680px,calc(100vh-7rem))] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-cyan-electric/20 bg-ocean-900/95 shadow-2xl shadow-black/40 backdrop-blur-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-ocean-800 to-ocean-900 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-electric/15 text-cyan-electric ring-1 ring-cyan-electric/30">
                <Bot size={20} />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-ocean-900" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">PIRAGU AI</div>
                <div className="text-[11px] text-cyan-electric/80">Asistente agéntico · Fegapiraguismo</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-md p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
              aria-label="Cerrar chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Agent selector */}
          <div className="border-b border-white/10 px-3 py-2 bg-ocean-950/40">
            <div className="relative">
              <button
                onClick={() => setShowAgents((v) => !v)}
                className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-white/80 hover:border-cyan-electric/30 transition"
              >
                <span className="flex items-center gap-2">
                  <span className="text-cyan-electric">{AGENT_ICONS[agentId]}</span>
                  <span className="font-medium text-white/90">{selectedAgent.shortName}</span>
                  <span className="text-white/40 hidden sm:inline">· {selectedAgent.department}</span>
                </span>
                <ChevronDown size={14} className={cn("transition", showAgents && "rotate-180")} />
              </button>
              {showAgents && (
                <div className="absolute left-0 right-0 top-full z-10 mt-1 max-h-64 overflow-auto rounded-lg border border-white/10 bg-ocean-800 p-1 shadow-xl">
                  {AGENT_LIST.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => {
                        setAgentId(a.id);
                        setShowAgents(false);
                      }}
                      className={cn(
                        "flex w-full items-start gap-2 rounded-md px-2.5 py-2 text-left text-xs hover:bg-white/5",
                        agentId === a.id && "bg-cyan-electric/10 text-cyan-electric"
                      )}
                    >
                      <span className="mt-0.5 text-cyan-electric">{AGENT_ICONS[a.id]}</span>
                      <span>
                        <span className="block font-medium text-white/90">{a.name}</span>
                        <span className="block text-white/45">{a.department}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                    m.role === "user"
                      ? "bg-cyan-electric text-ocean-950 rounded-br-md"
                      : "bg-white/7 text-white/90 border border-white/10 rounded-bl-md"
                  )}
                >
                  {m.role === "assistant" && m.agentName && (
                    <div className="mb-1.5 flex items-center gap-2 text-[10px] uppercase tracking-wider text-cyan-electric/80">
                      <Sparkles size={10} />
                      <span>{m.agentName}</span>
                      {m.mode === "demo" && <span className="text-white/30">· demo</span>}
                      {m.mode === "live" && m.provider && <span className="text-emerald-400/70">· {m.provider}</span>}
                    </div>
                  )}
                  <MessageContent content={m.content} />
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md border border-white/10 bg-white/7 px-4 py-3 text-sm text-white/70">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin text-cyan-electric" />
                    PIRA AI está pensando...
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="border-t border-white/10 px-3 py-2 bg-ocean-950/30">
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {QUICK_ACTIONS.map((qa) => (
                <button
                  key={qa}
                  onClick={() => handleQuickAction(qa)}
                  disabled={loading}
                  className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-white/70 hover:border-cyan-electric/40 hover:text-cyan-electric transition disabled:opacity-50"
                >
                  {qa}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="border-t border-white/10 p-3 bg-ocean-900">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
              className="flex items-end gap-2"
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send();
                  }
                }}
                placeholder="Escribe a PIRA AI..."
                rows={1}
                className="min-h-[42px] max-h-28 flex-1 resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-electric/50 focus:ring-1 focus:ring-cyan-electric/30"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-cyan-electric text-ocean-950 hover:bg-cyan-glow transition disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Enviar"
              >
                <Send size={16} />
              </button>
            </form>
            <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-white/30">
              <span>Motor: Groq · Gemini · OpenRouter · Grok (fallback)</span>
              <span>v1.0</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "group relative flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all duration-300",
          open
            ? "bg-ocean-800 text-white border border-white/20"
            : "bg-cyan-electric text-ocean-950 hover:scale-105 shadow-glow"
        )}
        aria-label={open ? "Cerrar PIRA AI" : "Abrir PIRA AI"}
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
        {!open && (
          <>
            <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-rescue ring-2 ring-ocean-900" />
            <span className="absolute inset-0 rounded-full bg-cyan-electric/30 animate-ping opacity-40" />
          </>
        )}
        {!open && (
          <span className="absolute right-full mr-3 whitespace-nowrap rounded-lg bg-ocean-800 border border-white/10 px-3 py-1.5 text-xs text-white/90 opacity-0 shadow-lg group-hover:opacity-100 transition pointer-events-none">
            PIRA AI · Pregúntame
          </span>
        )}
      </button>
    </div>
  );
}

/** Render simple markdown-ish bold/line breaks safely (no external dep). */
function MessageContent({ content }: { content: string }) {
  // Split on **bold**
  const parts = content.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}
