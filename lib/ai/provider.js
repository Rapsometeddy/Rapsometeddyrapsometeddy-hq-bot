const DEFAULT_MODELS = {
  openai: "gpt-4o-mini",
  anthropic: "claude-3-5-haiku-latest",
  huggingface: "meta-llama/Llama-3.1-8B-Instruct"
};

function getProviderConfig(env = process.env) {
  const requested = String(env.AI_PROVIDER || "").trim().toLowerCase();
  const allowPaid = String(env.AI_ALLOW_PAID_PROVIDERS || "").toLowerCase() === "true";
  const candidates = {
    huggingface: { key: env.HF_TOKEN, baseUrl: "https://router.huggingface.co/v1", model: env.AI_MODEL || DEFAULT_MODELS.huggingface },
    ...(allowPaid ? {
      openai: { key: env.OPENAI_API_KEY, baseUrl: "https://api.openai.com/v1", model: env.AI_MODEL || DEFAULT_MODELS.openai },
      anthropic: { key: env.ANTHROPIC_API_KEY, baseUrl: "https://api.anthropic.com/v1", model: env.AI_MODEL || DEFAULT_MODELS.anthropic }
    } : {})
  };
  const order = requested ? [requested] : ["huggingface"];
  for (const name of order) {
    const item = candidates[name];
    if (item && item.key) return { provider: name, ...item };
  }
  return { provider: null, configured: false, supported: Object.keys(candidates) };
}

async function requestChatCompletion({ provider, key, baseUrl, model, messages, signal }) {
  if (provider === "anthropic") {
    const system = messages.filter(m => m.role === "system").map(m => m.content).join("\n\n");
    const conversation = messages.filter(m => m.role !== "system");
    const response = await fetch(baseUrl + "/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({ model, max_tokens: 1400, system, messages: conversation }),
      signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error?.message || "Anthropic request failed (" + response.status + ")");
    return (data.content || []).filter(x => x.type === "text").map(x => x.text).join("\n").trim();
  }

  const response = await fetch(baseUrl + "/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + key
    },
    body: JSON.stringify({ model, messages, temperature: 0.3, max_tokens: 1400 }),
    signal
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || data.error || "AI provider request failed (" + response.status + ")");
  return String(data.choices?.[0]?.message?.content || "").trim();
}

module.exports = { getProviderConfig, requestChatCompletion };
