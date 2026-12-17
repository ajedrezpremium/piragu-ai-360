// Motor LLM multi-proveedor con fallback automático.
// Orden: Groq -> Gemini -> OpenRouter -> Grok.
// Cada proveedor tiene lista de modelos free para alternar al mejor disponible.
// Si no hay claves, devuelve null para que la capa superior use modo demo.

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
  modelEnv: string;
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
    defaultModels: [
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
      "llama3-70b-8192",
      "mixtral-8x7b-32768",
      "gemma2-9b-it",
    ],
  },
  {
    id: "gemini",
    name: "Google Gemini",
    envKey: "GEMINI_API_KEY",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    modelEnv: "GEMINI_MODEL",
    defaultModels: [
      "gemini-2.0-flash",
      "gemini-2.0-flash-lite",
      "gemini-1.5-flash",
      "gemini-1.5-flash-8b",
      "gemini-2.5-flash-preview-05-20",
    ],
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    envKey: "OPENROUTER_API_KEY",
    baseUrl: "https://openrouter.ai/api/v1/chat/completions",
    modelEnv: "OPENROUTER_MODEL",
    defaultModels: [
      "meta-llama/llama-3.3-70b-instruct:free",
      "meta-llama/llama-3.1-8b-instruct:free",
      "google/gemma-3-12b-it:free",
      "google/gemma-2-9b-it:free",
      "qwen/qwen-2.5-72b-instruct:free",
      "mistralai/mistral-7b-instruct:free",
    ],
    extraHeaders: {
      "HTTP-Referer": "https://piragu-ai-360.vercel.app",
      "X-Title": "PIRAGU AI 360",
    },
  },
  {
    id: "grok",
    name: "Grok (xAI)",
    envKey: "GROK_API_KEY",
    baseUrl: "https://api.x.ai/v1/chat/completions",
    modelEnv: "GROK_MODEL",
    defaultModels: ["grok-2-latest", "grok-beta", "grok-2-1212"],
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
    model: process.env[p.modelEnv] || p.defaultModels[0],
  }));
}

function getConfiguredProviders(): (ProviderConfig & { apiKey: string; models: string[] })[] {
  return PROVIDERS.filter((p) => Boolean(process.env[p.envKey])).map((p) => {
    const envModel = process.env[p.modelEnv]?.trim();
    const models = envModel ? [envModel, ...p.defaultModels.filter((m) => m !== envModel)] : p.defaultModels;
    return { ...p, apiKey: process.env[p.envKey] as string, models };
  });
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
        max_tokens: 1000,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`${provider.name}/${model} HTTP ${res.status}: ${body.slice(0, 180)}`);
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      error?: { message?: string };
    };

    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) {
      const errMsg = data?.error?.message || "Respuesta vacía";
      throw new Error(`${provider.name}/${model}: ${errMsg}`);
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
 * Genera una respuesta usando el primer proveedor/modelo disponible.
 * Fallback automático: Groq -> Gemini -> OpenRouter -> Grok.
 * Dentro de cada proveedor prueba varios modelos free en orden.
 */
export async function generateWithFallback(
  messages: ChatMessage[],
  options?: { timeoutMs?: number }
): Promise<EngineResult> {
  const timeoutMs = options?.timeoutMs ?? 20000;
  const configured = getConfiguredProviders();
  const tried: string[] = [];

  if (configured.length === 0) {
    return { ok: false, error: "NO_PROVIDERS_CONFIGURED", tried };
  }

  const errors: string[] = [];
  for (const provider of configured) {
    for (const model of provider.models) {
      const label = `${provider.id}:${model}`;
      tried.push(label);
      try {
        const result = await callProvider(provider, model, messages, timeoutMs);
        return { ok: true, result, tried };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`[${label}] ${msg}`);
        // continue to next model/provider
      }
    }
  }

  return {
    ok: false,
    error: `Todos los proveedores/modelos fallaron:\n${errors.slice(-8).join("\n")}`,
    tried,
  };
}
