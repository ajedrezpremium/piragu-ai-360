// Motor LLM multi-proveedor con fallback automático.
// Orden: Groq -> Gemini -> OpenRouter -> Grok.
// Todos se consumen vía API compatible con OpenAI (/chat/completions).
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
  defaultModel: string;
  extraHeaders?: Record<string, string>;
};

const PROVIDERS: ProviderConfig[] = [
  {
    id: "groq",
    name: "Groq",
    envKey: "GROQ_API_KEY",
    baseUrl: "https://api.groq.com/openai/v1/chat/completions",
    modelEnv: "GROQ_MODEL",
    defaultModel: "llama-3.3-70b-versatile",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    envKey: "GEMINI_API_KEY",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    modelEnv: "GEMINI_MODEL",
    defaultModel: "gemini-2.0-flash",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    envKey: "OPENROUTER_API_KEY",
    baseUrl: "https://openrouter.ai/api/v1/chat/completions",
    modelEnv: "OPENROUTER_MODEL",
    defaultModel: "meta-llama/llama-3.3-70b-instruct:free",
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
    defaultModel: "grok-2-latest",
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
    model: process.env[p.modelEnv] || p.defaultModel,
  }));
}

function getConfiguredProviders(): (ProviderConfig & { apiKey: string; model: string })[] {
  return PROVIDERS.filter((p) => Boolean(process.env[p.envKey])).map((p) => ({
    ...p,
    apiKey: process.env[p.envKey] as string,
    model: process.env[p.modelEnv] || p.defaultModel,
  }));
}

async function callProvider(
  provider: ProviderConfig & { apiKey: string; model: string },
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
        model: provider.model,
        messages,
        temperature: 0.6,
        max_tokens: 900,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`${provider.name} HTTP ${res.status}: ${body.slice(0, 200)}`);
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      error?: { message?: string };
    };

    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) {
      const errMsg = data?.error?.message || "Respuesta vacía";
      throw new Error(`${provider.name}: ${errMsg}`);
    }

    return {
      text,
      provider: provider.name,
      model: provider.model,
      latencyMs: Date.now() - started,
    };
  } finally {
    clearTimeout(timer);
  }
}

export type EngineResult =
  | { ok: true; result: LLMResult; tried: string[] }
  | { ok: false; error: string; tried: string[] };

/**
 * Genera una respuesta usando el primer proveedor disponible.
 * Fallback automático: Groq -> Gemini -> OpenRouter -> Grok.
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
    tried.push(provider.id);
    try {
      const result = await callProvider(provider, messages, timeoutMs);
      return { ok: true, result, tried };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`[${provider.name}] ${msg}`);
      // continue to next provider
    }
  }

  return {
    ok: false,
    error: `Todos los proveedores fallaron:\n${errors.join("\n")}`,
    tried,
  };
}
