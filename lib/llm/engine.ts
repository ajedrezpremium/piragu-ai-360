// Motor LLM multi-proveedor con fallback automático.
// Orden pedido: Groq -> OpenRouter -> Gemini -> Grok.
// Cada proveedor prueba varios modelos FREE en orden hasta encontrar uno disponible.
// Soporta override por env: GROQ_MODEL / GROQ_MODELS (coma-separado), etc.

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LLMResult = {
  text: string;
  provider: string;
  model: string;
  latencyMs: number;
};

type ProviderConfig = {
  id: string;
  name: string;
  envKey: string;
  baseUrl: string;
  modelEnv: string;      // single model override
  modelsEnv: string;     // comma-separated list override
  defaultModels: string[];
  extraHeaders?: Record<string, string>;
};

const PROVIDERS: ProviderConfig[] = [
  {
    id: "groq",
    name: "Groq",
    envKey: "GROQ_API_KEY",
    baseUrl: "https://api.groq.com/openai/v1/chat/completions",
    modelEnv: "GROQ_MODEL",
    modelsEnv: "GROQ_MODELS",
    // Modelos free Groq (orden: mejor calidad -> más ligero). Se alternan si uno falla.
    defaultModels: [
      "openai/gpt-oss-120b",
      "qwen/qwen3.8-27b",
      "openai/gpt-oss-20b",
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
    ],
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    envKey: "OPENROUTER_API_KEY",
    baseUrl: "https://openrouter.ai/api/v1/chat/completions",
    modelEnv: "OPENROUTER_MODEL",
    modelsEnv: "OPENROUTER_MODELS",
    // Modelos :free de OpenRouter (alternan por disponibilidad)
    defaultModels: [
      "google/gemma-4-31b-it:free",
      "google/gemma-4-26b-a4b-it:free",
      "meta-llama/llama-3.3-70b-instruct:free",
      "meta-llama/llama-3.1-8b-instruct:free",
      "nvidia/nemotron-3.5-lightning:free",
      "nvidia/nemotron-3.5-super-vl:free",
      "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
    ],
    extraHeaders: {
      "HTTP-Referer": "https://piragu-ai-360.vercel.app",
      "X-Title": "PIRAGU AI 360",
    },
  },
  {
    id: "gemini",
    name: "Google Gemini",
    envKey: "GEMINI_API_KEY",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    modelEnv: "GEMINI_MODEL",
    modelsEnv: "GEMINI_MODELS",
    // Modelos free Gemini (endpoint OpenAI-compatible)
    defaultModels: [
      "gemini-2.5-flash",
      "gemini-flash-latest",
      "gemini-2.5-flash-lite",
      "gemini-flash-lite-latest",
      "gemini-3-flash-preview",
      "gemini-2.5-pro",
    ],
  },
  {
    id: "grok",
    name: "Grok (xAI)",
    envKey: "GROK_API_KEY",
    baseUrl: "https://api.x.ai/v1/chat/completions",
    modelEnv: "GROK_MODEL",
    modelsEnv: "GROK_MODELS",
    // Grok (normalmente de pago; se prueba por si hay crédito/disponibilidad)
    defaultModels: ["grok-2-latest", "grok-2-1212", "grok-beta"],
  },
];

export type ProviderStatus = {
  id: string;
  name: string;
  configured: boolean;
  model: string;
};

export function getProviderStatus(): ProviderStatus[] {
  return PROVIDERS.map((p) => ({
    id: p.id,
    name: p.name,
    configured: Boolean(process.env[p.envKey]),
    model: resolveModels(p)[0] || p.defaultModels[0],
  }));
}

function parseModelsEnv(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function resolveModels(p: ProviderConfig): string[] {
  // Priority: MODELS list env > single MODEL env > defaults. Dedupe preserving order.
  const fromList = parseModelsEnv(process.env[p.modelsEnv]);
  const single = (process.env[p.modelEnv] || "").trim();
  const combined = [...fromList, ...(single ? [single] : []), ...p.defaultModels];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of combined) {
    if (!seen.has(m)) { seen.add(m); out.push(m); }
  }
  return out;
}

function getConfiguredProviders(): (ProviderConfig & { apiKey: string; models: string[] })[] {
  return PROVIDERS.filter((p) => Boolean(process.env[p.envKey])).map((p) => ({
    ...p,
    apiKey: process.env[p.envKey] as string,
    models: resolveModels(p),
  }));
}

async function callProvider(
  provider: ProviderConfig & { apiKey: string },
  model: string,
  messages: ChatMessage[],
  timeoutMs: number
): Promise<LLMResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();
  try {
    const res = await fetch(provider.baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${provider.apiKey}`,
        ...(provider.extraHeaders || {}),
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.5,
        max_tokens: 1600,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      const err = new Error(`${provider.name}/${model} HTTP ${res.status}: ${body.slice(0, 180)}`) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string }; finish_reason?: string }[];
      error?: { message?: string };
    };

    const choice = data?.choices?.[0];
    const text = choice?.message?.content?.trim();
    if (!text) {
      const errMsg = data?.error?.message || "Respuesta vacía";
      throw new Error(`${provider.name}/${model}: ${errMsg}`);
    }

    // Algunos modelos free (p. ej. reasoning en OpenRouter) agotan max_tokens
    // razonando y devuelven una respuesta cortada. No la damos por válida:
    // pasamos al siguiente modelo/proveedor para priorizar calidad.
    if (choice?.finish_reason === "length") {
      throw new Error(`${provider.name}/${model}: respuesta truncada (finish_reason=length)`);
    }
    if (text.length < 12) {
      throw new Error(`${provider.name}/${model}: respuesta demasiado corta (${text.length} chars)`);
    }

    return { text, provider: provider.name, model, latencyMs: Date.now() - started };
  } finally {
    clearTimeout(timer);
  }
}

export type EngineResult =
  | { ok: true; result: LLMResult; tried: string[] }
  | { ok: false; error: string; tried: string[] };

/**
 * Genera una respuesta usando el primer proveedor/modelo FREE disponible.
 * Orden: Groq -> OpenRouter -> Gemini -> Grok.
 * Dentro de cada proveedor prueba varios modelos en orden (alternancia/fallback).
 */
export async function generateWithFallback(
  messages: ChatMessage[],
  options?: { timeoutMs?: number; budgetMs?: number }
): Promise<EngineResult> {
  const timeoutMs = options?.timeoutMs ?? 20000;
  const envBudget = Number(process.env.LLM_BUDGET_MS || 0);
  const budgetMs = options?.budgetMs ?? (envBudget > 0 ? envBudget : 42000);
  const deadline = Date.now() + budgetMs;
  const configured = getConfiguredProviders();
  const tried: string[] = [];

  if (configured.length === 0) {
    return { ok: false, error: "NO_PROVIDERS_CONFIGURED", tried };
  }

  const errors: string[] = [];
  for (const provider of configured) {
    let skipProvider = false;
    for (const model of provider.models) {
      if (skipProvider) break;
      // Presupuesto global: si ya no queda tiempo razonable, pasamos a modo demo
      // en lugar de encadenar timeouts de todos los modelos/proveedores.
      const remaining = deadline - Date.now();
      if (remaining < 2500) {
        errors.push(`[budget] Presupuesto LLM agotado (${budgetMs} ms)`);
        return {
          ok: false,
          error: `Todos los proveedores/modelos fallaron:\n${errors.slice(-8).join("\n")}`,
          tried,
        };
      }
      const label = `${provider.id}:${model}`;
      tried.push(label);
      try {
        const result = await callProvider(provider, model, messages, Math.min(timeoutMs, remaining));
        return { ok: true, result, tried };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`[${label}] ${msg}`);
        const status = (err as { status?: number })?.status;
        // Clave inválida/sin crédito: no tiene sentido probar más modelos del proveedor.
        if (status === 401 || status === 402 || status === 403) {
          skipProvider = true;
        }
        // sigue con el siguiente modelo/proveedor (alternancia al mejor disponible)
      }
    }
  }

  return {
    ok: false,
    error: `Todos los proveedores/modelos fallaron:
${errors.slice(-8).join("\n")}`,
    tried,
  };
}
