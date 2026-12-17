import { NextRequest, NextResponse } from "next/server";
import { AGENTS, AgentId, getAgent, routeIntent } from "@/lib/agents/prompts";
import { generateWithFallback, getProviderStatus, type ChatMessage } from "@/lib/llm/engine";
import { retrievePiraguismoContext } from "@/lib/rag/piraguismo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  message?: string;
  agentId?: AgentId;
  history?: { role: "user" | "assistant"; content: string }[];
};

function buildDemoReply(message: string, agentId: AgentId): string {
  const t = message.toLowerCase();

  // Quick action / common intents
  if (t.includes("estado") && (t.includes("ría") || t.includes("ria") || t.includes("hoy") || t.includes("mar"))) {
    return [
      "🌊 **Estado en vivo de las rías (demo)**",
      "",
      "- **Ría de Arousa (Vilagarcía):** óptimo · viento 12 km/h · agua 16°C · oleaje 0.3 m.",
      "- **Ría de Vigo (Cesantes):** precaución · viento 18 km/h · agua 15°C · oleaje 0.6 m (palistas experimentados).",
      "- **Ría de Pontevedra:** óptimo · viento 8 km/h · agua 17°C · oleaje 0.2 m.",
      "- **Ribeira Sacra (Miño):** óptimo · viento 5 km/h · agua 14°C · calmo.",
      "- **Costa da Morte (Muxía):** ALERTA · viento 28 km/h · oleaje 1.4 m. **No salir**.",
      "",
      "⚠️ Recomendación: evita Costa da Morte hoy. Para Vigo, salida solo para palistas con experiencia y chaleco. Fuente oficial: MeteoGalicia.",
      "",
      "Puedes ver más en el módulo **/seguridad**.",
    ].join("\n");
  }

  if (t.includes("resumen") && (t.includes("día") || t.includes("dia") || t.includes("operativo"))) {
    return [
      "📋 **Resumen operativo del día (demo)**",
      "",
      "- **Embarcaciones en agua:** 4 (1 con retraso leve: K2-Nelo-03 en Verducido).",
      "- **Alertas meteorológicas:** 2 activas (viento Vigo, alerta Costa da Morte).",
      "- **Material:** 7/10 operativo · 1 en reparación (C1 Vajda Demon) · 2 en revisión.",
      "- **Reservas turísticas hoy:** 12 (Rías Baixas lidera).",
      "- **Licencias activas:** 248 en 52 clubes federados.",
      "",
      "Acción sugerida: revisar el retraso de **SA-003** en /seguridad y la reparación del **C1 Vajda Demon** en /inventario.",
    ].join("\n");
  }

  if (t.includes("registrar") && t.includes("salida")) {
    return [
      "✅ **Registro de salida al agua (demo)**",
      "",
      "Para registrar una salida necesito:",
      "1. Deportista / tripulación",
      "2. Embarcación (ID)",
      "3. Zona (ría/embalse/río)",
      "4. Hora de salida y regreso estimado",
      "5. Contacto en tierra",
      "",
      "Puedes hacerlo directamente en **/seguridad** con el botón **Check-in**. En modo demo queda registrado localmente.",
      "",
      "⚠️ Recuerda: comprueba viento y oleaje antes de salir. Si viento > 25 km/h, no salgas.",
    ].join("\n");
  }

  if (t.includes("daño") || t.includes("dano") || t.includes("reportar")) {
    return [
      "🔧 **Reporte de incidencia de material (demo)**",
      "",
      "Puedo abrir una incidencia. Indícame:",
      "1. ID o nombre de la embarcación/material",
      "2. Tipo de daño (fisura, delaminación, herraje, pala, chaleco...)",
      "3. Gravedad (leve / media / crítica)",
      "4. ¿Impide el uso seguro?",
      "",
      "Mientras tanto, regla de oro: **si hay duda sobre seguridad estructural, el material pasa a 'En revisión' y no se usa**.",
      "Gestiona incidencias en **/inventario**.",
    ].join("\n");
  }

  if (t.includes("ruta") && (t.includes("fácil") || t.includes("facil") || t.includes("famil"))) {
    return [
      "🧭 **Rutas recomendadas para iniciación/familia (demo)**",
      "",
      "1. **Ruta dos Batuxos - Illa de Arousa** (Rías Baixas) · Iniciación · 2h · 6 km · 25€ · Club CM Rianxo. Aguas calmas entre bateas.",
      "2. **Ría de Aldán - Ruta familiar** (Rías Baixas) · Iniciación · 1h 30m · 5 km · 20€ · Club Náutico Aldán. Muy segura.",
      "3. **Descenso do Miño - Tui a Guarda** · Iniciación · 2h 30m · 12 km · 30€ · Club Kayak Tudense. Corriente a favor.",
      "",
      "Qué llevar: chaleco (obligatorio), agua, gorra, protección solar, calzado que se moje, camiseta técnica. Evita algodón.",
      "Reserva en el módulo **/turismo**.",
    ].join("\n");
  }

  // Agent-specific defaults
  const byAgent: Record<AgentId, string> = {
    orchestrator:
      "Soy **PIRAGU AI**, el asistente central de PIRAGU AI 360. Puedo ayudarte con rendimiento técnico, gestión de clubes, seguridad en el agua, inventario de material y turismo náutico. Dime qué necesitas y te respondo de forma accionable. (Demo v1.0 en modo sin LLM: configura una clave GROQ/GEMINI/OPENROUTER/GROK para respuestas generativas reales.)",
    biomec_agent:
      "📈 **Biomec Agent (demo):** Puedo analizar métricas de palada (cadencia, simetría, longitud, FC) y proponerte drills. Compárteme tus datos de sesión (SPM, distancia, tiempo, FC, sensaciones) y te doy feedback técnico. Ver módulo **/rendimiento**.",
    club_ops_agent:
      "🏛️ **Club Ops Agent (demo):** Puedo ayudarte con licencias, comunicados, actas, calendario de regatas y subvenciones. Dime qué documento necesitas y lo redacto. Ver módulo **/clubes**.",
    safety_guardian_agent:
      "🛟 **Safety Guardian (demo):** La seguridad es lo primero. Puedo evaluar condiciones, registrar salidas/check-out y darte protocolos. Antes de salir, confirma viento, oleaje y temperatura del agua. Emergencias: 112. Ver módulo **/seguridad**.",
    fleet_manager_agent:
      "🔧 **Fleet Manager (demo):** Puedo ayudarte a gestionar inventario, reportar incidencias y planificar mantenimiento. Indícame la embarcación y el problema. Ver módulo **/inventario**.",
    nautical_tourism_agent:
      "🧭 **Nautical Tourism (demo):** Te recomiendo rutas por nivel en Rías Baixas, Ribeira Sacra, Costa da Morte o Miño. Dime nivel, fecha y cuántas personas. Ver módulo **/turismo**.",
  };

  return byAgent[agentId];
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    name: "PIRAGU AI Agent Engine",
    version: "1.0.0",
    providers: getProviderStatus(),
    agents: Object.values(AGENTS).map((a) => ({
      id: a.id,
      name: a.name,
      department: a.department,
    })),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Body;
    const message = (body.message || "").trim();
    if (!message) {
      return NextResponse.json({ ok: false, error: "Mensaje vacío" }, { status: 400 });
    }

    const routed = routeIntent(message);
    const selectedAgentId: AgentId =
      body.agentId && body.agentId in AGENTS ? body.agentId : routed;
    const agent = getAgent(selectedAgentId);

    const history = (body.history || []).slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const rag = retrievePiraguismoContext(message, 4);

    const system = [
      agent.systemPrompt,
      `\nMODO EXPERTO (RAG PIRAGÜISMO): Eres un "sabelotodo" de piragüismo. Usa el conocimiento recuperado cuando sea relevante. Si el usuario pregunta algo fuera del contexto recuperado pero dentro del piragüismo, responde con tu conocimiento experto igualmente. Si es una cuestión de seguridad, sé conservador. Cita fuentes oficiales cuando proceda (FEGAPI fegapi.es, RFEP, ICF, MeteoGalicia).`,
      `\nCONOCIMIENTO RECUPERADO (base local PIRAGU AI):\n${rag.contextText}`,
      routed !== selectedAgentId
        ? `\n[Nota de enrutamiento: el router heurístico sugirió ${routed}, pero el usuario seleccionó ${selectedAgentId}.]`
        : `\n[Nota de enrutamiento: intención detectada -> ${routed}.]`,
    ].join("\n");

    const messages: ChatMessage[] = [
      { role: "system", content: system },
      ...history,
      { role: "user", content: message },
    ];

    const engineResult = await generateWithFallback(messages, { timeoutMs: 20000 });

    if (engineResult.ok) {
      return NextResponse.json({
        ok: true,
        reply: engineResult.result.text,
        agent: { id: agent.id, name: agent.name, department: agent.department },
        routedTo: routed,
        provider: engineResult.result.provider,
        model: engineResult.result.model,
        latencyMs: engineResult.result.latencyMs,
        mode: "live",
        tried: engineResult.tried,
        rag: { chunks: rag.chunks.map((c) => ({ id: c.id, title: c.title })) },
      });
    }

    // Fallback a modo demo si no hay proveedores o todos fallaron
    const demoReply = buildDemoReply(message, selectedAgentId);
    return NextResponse.json({
      ok: true,
      reply: demoReply,
      agent: { id: agent.id, name: agent.name, department: agent.department },
      routedTo: routed,
      provider: "demo",
      model: "demo-mode",
      mode: "demo",
      tried: engineResult.tried,
      rag: { chunks: rag.chunks.map((c) => ({ id: c.id, title: c.title })) },
      engineNote: engineResult.error === "NO_PROVIDERS_CONFIGURED"
        ? "Sin claves LLM configuradas. Modo demo activo."
        : "Proveedores LLM no disponibles. Modo demo activo.",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error interno";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
