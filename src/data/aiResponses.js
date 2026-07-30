// ============================================================
//  aiResponses.js — Multi-Provider AI Engine
//
//  CORS Strategy:
//  - NVIDIA NIM: Vite dev proxy at /api/nvidia/* routes to
//    https://integrate.api.nvidia.com/v1/* (no browser CORS).
//  - Gemini / OpenRouter / OpenAI: direct browser fetch (CORS allowed).
// ============================================================

// ── Read key: Settings UI (priority) then Vite .env ──────────
function getKey(envName, userApiKeys = {}) {
  const fromUser = userApiKeys[envName];
  if (fromUser && typeof fromUser === "string" && fromUser.trim()) {
    return fromUser.trim();
  }
  const fromEnv = import.meta.env[envName];
  if (fromEnv && typeof fromEnv === "string" && fromEnv.trim()) {
    return fromEnv.trim();
  }
  return "";
}

// ── Map stored model ID → provider + real model name ─────────
function resolveModel(modelId) {
  if (!modelId) return { provider: "none", realId: "" };

  // Explicit provider prefixes
  if (modelId.startsWith("nvidia/")) {
    return { provider: "nvidia", realId: modelId.slice(7) };
  }
  if (modelId.startsWith("openrouter/")) {
    return { provider: "openrouter", realId: modelId.slice(11) };
  }
  if (modelId.startsWith("gemini") || modelId.startsWith("models/gemini")) {
    return { provider: "gemini", realId: modelId.replace("models/", "") };
  }

  // Official OpenAI models (e.g. gpt-4o, gpt-4o-mini, gpt-4-turbo)
  if (
    modelId.startsWith("openai/gpt-4") ||
    modelId.startsWith("openai/gpt-3") ||
    modelId.startsWith("gpt-4") ||
    modelId.startsWith("gpt-3")
  ) {
    return { provider: "openai", realId: modelId.replace("openai/", "") };
  }

  // Default fallback: assume NVIDIA NIM (covers nvidia models like openai/gpt-oss-120b, meta/llama, etc.)
  return { provider: "nvidia", realId: modelId };
}

// ─────────────────────────────────────────────────────────────
//  fetchLiveModels — called by "Fetch Models" button
// ─────────────────────────────────────────────────────────────
export async function fetchLiveModels(apiKeys = {}) {
  const allModels = [];
  const errors    = [];

  // ── 1. NVIDIA NIM ────────────────────────────────────────────
  const nvidiaKey = getKey("VITE_NVIDIA_API_KEY", apiKeys);
  if (nvidiaKey) {
    try {
      const res = await fetch("/api/nvidia/models", {
        headers: {
          Authorization: `Bearer ${nvidiaKey}`,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(15000),
      });

      if (res.ok) {
        const data = await res.json();
        const items = Array.isArray(data?.data) ? data.data : [];
        items.forEach((m) => {
          allModels.push({
            id:        `nvidia/${m.id}`,
            name:      `🟢 ${m.id}`,
            provider:  "NVIDIA NIM",
            realModel: m.id,
          });
        });
        console.log(`[NexusAI] NVIDIA NIM: ${items.length} models fetched (live)`);

      } else if (res.status === 401 || res.status === 403) {
        const body = await res.json().catch(() => ({}));
        const msg  = body?.detail ?? body?.message ?? res.statusText;
        errors.push(`NVIDIA key rejected (${res.status}): ${msg}`);
      } else {
        errors.push(`NVIDIA error (HTTP ${res.status})`);
      }

    } catch (err) {
      errors.push(`NVIDIA network error: ${err.message}`);
    }
  }

  // ── 2. Google Gemini ─────────────────────────────────────────
  const geminiKey = getKey("VITE_GEMINI_API_KEY", apiKeys);
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${geminiKey}`,
        { signal: AbortSignal.timeout(15000) }
      );
      if (res.ok) {
        const data  = await res.json();
        const items = (data?.models ?? []).filter(
          (m) => m.supportedGenerationMethods?.includes("generateContent")
        );
        items.forEach((m) => {
          const shortId = m.name.replace("models/", "");
          allModels.push({
            id:        shortId,
            name:      `⚡ ${m.displayName || shortId}`,
            provider:  "Google Gemini",
            realModel: shortId,
          });
        });
        console.log(`[NexusAI] Gemini: ${items.length} models fetched (live)`);
      } else {
        const err = await res.json().catch(() => ({}));
        errors.push(`Gemini (${res.status}): ${err.error?.message ?? res.statusText}`);
      }
    } catch (err) {
      errors.push(`Gemini network error: ${err.message}`);
    }
  }

  // ── 3. OpenRouter ─────────────────────────────────────────────
  const openrouterKey = getKey("VITE_OPENROUTER_API_KEY", apiKeys);
  if (openrouterKey) {
    try {
      const res = await fetch("https://openrouter.ai/api/v1/models", {
        headers: {
          Authorization: `Bearer ${openrouterKey}`,
          "HTTP-Referer": typeof window !== "undefined" ? window.location.origin : "",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const data = await res.json();
        (data?.data ?? []).forEach((m) => {
          allModels.push({
            id:        `openrouter/${m.id}`,
            name:      `🔮 ${m.name || m.id}`,
            provider:  "OpenRouter",
            realModel: m.id,
          });
        });
        console.log(`[NexusAI] OpenRouter: ${data?.data?.length ?? 0} models fetched (live)`);
      } else {
        errors.push(`OpenRouter (${res.status})`);
      }
    } catch (err) {
      errors.push(`OpenRouter network error: ${err.message}`);
    }
  }

  // ── 4. OpenAI ────────────────────────────────────────────────
  const openaiKey = getKey("VITE_OPENAI_API_KEY", apiKeys);
  if (openaiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/models", {
        headers: { Authorization: `Bearer ${openaiKey}` },
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const data = await res.json();
        (data?.data ?? [])
          .filter((m) => m.id.startsWith("gpt"))
          .forEach((m) => {
            allModels.push({
              id:        `openai/${m.id}`,
              name:      `⚡ ${m.id}`,
              provider:  "OpenAI",
              realModel: m.id,
            });
          });
        console.log("[NexusAI] OpenAI: models fetched (live)");
      } else {
        errors.push(`OpenAI (${res.status})`);
      }
    } catch (err) {
      errors.push(`OpenAI network error: ${err.message}`);
    }
  }

  return { models: allModels, errors };
}

// ─────────────────────────────────────────────────────────────
//  generateAiResponse — route to correct provider
// ─────────────────────────────────────────────────────────────
export async function generateAiResponse(
  userPrompt,
  selectedModelId = "",
  userApiKeys = {}
) {
  if (!selectedModelId) {
    return (
      "⚠️ **No model selected.**\n\n" +
      "1. Open **⚙️ Settings** and enter your API key.\n" +
      "2. Click **Fetch Models** to load available models.\n" +
      "3. Click the model pill in the input bar and select a model."
    );
  }

  const { provider, realId } = resolveModel(selectedModelId);

  switch (provider) {
    case "gemini": {
      const key = getKey("VITE_GEMINI_API_KEY", userApiKeys);
      if (!key) return missingKeyMsg("Google Gemini", "VITE_GEMINI_API_KEY", "AIzaSy...");
      return callGemini(userPrompt, realId, key);
    }

    case "nvidia": {
      const key = getKey("VITE_NVIDIA_API_KEY", userApiKeys);
      if (!key) return missingKeyMsg("NVIDIA NIM", "VITE_NVIDIA_API_KEY", "nvapi-...");
      return callOpenAICompat(userPrompt, "/api/nvidia/chat/completions", realId, key, "NVIDIA NIM");
    }

    case "openrouter": {
      const key = getKey("VITE_OPENROUTER_API_KEY", userApiKeys);
      if (!key) {
        return (
          "⚠️ **OpenRouter API Key Missing!**\n\n" +
          `Selected model: \`${selectedModelId}\`\n\n` +
          "Add your key in **⚙️ Settings → OpenRouter API Key**, or in `.env`:\n" +
          "```env\nVITE_OPENROUTER_API_KEY=sk-or-...\n```\n" +
          "Get a free key → [openrouter.ai/keys](https://openrouter.ai/keys)"
        );
      }
      return callOpenAICompat(
        userPrompt,
        "https://openrouter.ai/api/v1/chat/completions",
        realId,
        key,
        "OpenRouter"
      );
    }

    case "openai": {
      const key = getKey("VITE_OPENAI_API_KEY", userApiKeys);
      if (!key) return missingKeyMsg("OpenAI", "VITE_OPENAI_API_KEY", "sk-...");
      return callOpenAICompat(
        userPrompt,
        "https://api.openai.com/v1/chat/completions",
        realId,
        key,
        "OpenAI"
      );
    }

    default:
      return "⚠️ Unknown provider. Please select a valid model from the model picker.";
  }
}

// ── Private helpers ───────────────────────────────────────────
function missingKeyMsg(provider, envKey, example) {
  return (
    `⚠️ **${provider} API Key Missing!**\n\n` +
    `Add your key in **⚙️ Settings** or in \`.env\`:\n` +
    `\`\`\`env\n${envKey}=${example}\n\`\`\``
  );
}

async function callGemini(prompt, modelId, apiKey) {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      signal: AbortSignal.timeout(120000), // 120 seconds timeout for large models
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return `❌ **Gemini Error (${res.status})**: ${err.error?.message ?? res.statusText}`;
    }
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "⚠️ Empty response from Gemini.";
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError' || (err.message && err.message.toLowerCase().includes('time'))) {
      return `⏱️ **Gemini Response Timeout**: The AI model took longer than 2 minutes to respond. Please try again or select another model.`;
    }
    if (err.message === 'Failed to fetch') {
      return `🔌 **Connection Error**: Unable to reach Google Gemini endpoint. Please check your network connection.`;
    }
    return `❌ **Gemini Error**: ${err.message}`;
  }
}

async function callOpenAICompat(prompt, endpoint, modelName, apiKey, providerName) {
  try {
    const headers = {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (endpoint.includes("openrouter")) {
      headers["HTTP-Referer"] = typeof window !== "undefined" ? window.location.origin : "";
      headers["X-Title"] = "NexusAI";
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: modelName,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 2048,
      }),
      signal: AbortSignal.timeout(120000), // 120 seconds timeout for large 70B/120B models
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.error(`[NexusAI] ${providerName} error ${res.status}:`, err);
      const errorMsg =
        err.detail ||
        err.message ||
        err.error?.message ||
        err.title ||
        (typeof err === "string" ? err : null) ||
        res.statusText;
      return `❌ **${providerName} Error (${res.status})**: ${errorMsg}`;
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? `⚠️ Empty response from ${providerName}.`;
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError' || (err.message && err.message.toLowerCase().includes('time'))) {
      return `⏱️ **${providerName} Response Timeout**: The selected model (\`${modelName}\`) took longer than 2 minutes to respond. Please try again or select a faster model from the model picker.`;
    }
    if (err.message === 'Failed to fetch') {
      return `🔌 **Connection Error**: Unable to connect to ${providerName} proxy endpoint. Please ensure \`npm run dev\` is active or try selecting another model from the model picker.`;
    }
    return `❌ **${providerName} Error**: ${err.message}`;
  }
}
