const { askAI, getAIStatus } = require("./agent");

async function handleAICommand({ chat, user, text, send }) {
  const value = String(text || "").trim();
  if (!/^\/(?:ai|ask)(?:@\w+)?(?:\s|$)/i.test(value)) return false;

  if (!chat || chat.type !== "private") {
    await send(chat?.id, "🔐 AI commands are currently available in a private chat only.");
    return true;
  }

  const ownerId = String(process.env.HQ_OWNER_TELEGRAM_ID || "").trim();
  if (!ownerId || String(user?.id || "") !== ownerId) {
    await send(chat.id, "🔐 AI access is restricted to the configured HQ owner. Set HQ_OWNER_TELEGRAM_ID in the server environment before using AI commands.");
    return true;
  }

  if (/^\/ai(?:@\w+)?(?:\s|$)/i.test(value)) {
    const status = getAIStatus();
    const message = status.ready
      ? "🧠 Rapsometeddy AI status\n\nProvider: " + status.provider + "\nModel: " + status.model + "\n\n" + status.message + "\n\nUse /ask <question> to chat."
      : "🧠 Rapsometeddy AI status\n\n" + status.message + "\n\nSupported setup: HF_TOKEN, OPENAI_API_KEY or ANTHROPIC_API_KEY. Keep credentials in server environment variables only.\n\nUse /ask <question> after setup.";
    await send(chat.id, message);
    return true;
  }

  const prompt = value.replace(/^\/ask(?:@\w+)?\s*/i, "").trim();
  if (!prompt) {
    await send(chat.id, "Usage: /ask <your question>");
    return true;
  }

  await send(chat.id, "🧠 Rapsometeddy AI is thinking...");
  try {
    const result = await askAI(prompt);
    const header = "🧠 Rapsometeddy AI · " + result.provider + " / " + result.model + "\n\n";
    const response = header + result.answer;
    for (let i = 0; i < response.length; i += 3800) {
      await send(chat.id, response.slice(i, i + 3800));
    }
  } catch (error) {
    console.error("[HQ_AI_ERROR]", error);
    const message = error.code === "AI_NOT_CONFIGURED"
      ? "⚠️ " + error.message
      : "⚠️ AI request failed: " + String(error.message || "Unknown provider error").slice(0, 500);
    await send(chat.id, message);
  }
  return true;
}

module.exports = { handleAICommand };
