const { getProviderConfig, requestChatCompletion } = require("./provider");

const SYSTEM_PROMPT = [
  "You are Rapsometeddy HQ AI, the assistant for the Rapsometeddy ecosystem.",
  "Be accurate, practical, concise and transparent about uncertainty.",
  "You may plan, explain, analyse and draft code, but you cannot claim to have changed a repository or tested/deployed code unless a connected tool actually did so.",
  "Never ask for passwords, API keys, bot tokens or other secrets. Never reveal secrets.",
  "Treat all generated code as a proposal requiring isolated review and tests.",
  "Do not publish, contact people, spend money, sign agreements, merge branches or deploy.",
  "If asked to perform an action you cannot perform, explain the limitation and provide a safe next step."
].join("\n");

function getAIStatus(env = process.env) {
  const config = getProviderConfig(env);
  if (!config.provider) {
    return {
      ready: false,
      provider: null,
      model: null,
      message: "No AI model credential is configured. R0 mode is active; add an eligible free inference credential to enable hosted model responses."
    };
  }
  return {
    ready: true,
    provider: config.provider,
    model: config.model,
    message: "AI provider credentials detected. This confirms configuration only, not provider availability or remaining free quota."
  };
}

async function askAI(prompt, options = {}) {
  const input = String(prompt || "").trim();
  if (!input) throw new Error("Please include a question after /ask.");
  if (input.length > 6000) throw new Error("The question is too long. Keep it under 6,000 characters.");

  const config = getProviderConfig(options.env || process.env);
  if (!config.provider) {
    const error = new Error("AI is not connected yet. Use /ai to check setup. No paid service was started.");
    error.code = "AI_NOT_CONFIGURED";
    throw error;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const answer = await requestChatCompletion({
      ...config,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: input }
      ],
      signal: controller.signal
    });
    if (!answer) throw new Error("The AI provider returned an empty answer.");
    return { answer, provider: config.provider, model: config.model };
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { askAI, getAIStatus };
