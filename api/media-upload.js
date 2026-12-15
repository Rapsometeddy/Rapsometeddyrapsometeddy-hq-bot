const MAX_MEDIA_BYTES = 10 * 1024 * 1024;
const TELEGRAM_API = "https://api.telegram.org/bot";

export const config = {
  api: { bodyParser: false },
  maxDuration: 60
};

function readMedia(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", chunk => {
      size += chunk.length;
      if (size > MAX_MEDIA_BYTES) {
        reject(new Error("Media exceeds the 10 MB relay limit"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const expected = process.env.CONTENT_MACHINE_RENDER_SECRET;
  if (!expected || req.headers["x-render-secret"] !== expected) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }

  const token = process.env.BOT_TOKEN;
  if (!token) return res.status(503).json({ ok: false, error: "HQ Bot token is not configured" });

  const chatId = req.headers["x-telegram-chat-id"];
  if (!chatId || !/^[-]?\d+$/.test(String(chatId))) {
    return res.status(400).json({ ok: false, error: "A valid Telegram chat ID is required" });
  }

  try {
    const media = await readMedia(req);
    if (!media.length) return res.status(400).json({ ok: false, error: "Empty media body" });
    const isAudio = String(req.headers["x-media-type"] || "").toLowerCase() === "audio";
    const form = new FormData();
    form.append("chat_id", String(chatId));
    if (isAudio) {
      form.append("audio", new Blob([media], { type: "audio/mpeg" }), "rapsometeddy-instrumental.mp3");
    } else {
      form.append("supports_streaming", "true");
      form.append("video", new Blob([media], { type: "video/mp4" }), "rapsometeddy.mp4");
    }
    let caption = "";
    try {
      const encodedCaption = String(req.headers[isAudio ? "x-audio-caption-base64" : "x-video-caption-base64"] || "");
      if (encodedCaption) caption = Buffer.from(encodedCaption, "base64url").toString("utf8").slice(0, 900);
    } catch {
      return res.status(400).json({ ok: false, error: "Invalid encoded video caption" });
    }
    if (caption) form.append("caption", caption);

    const telegram = await fetch(TELEGRAM_API + token + (isAudio ? "/sendAudio" : "/sendVideo"), {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(30_000)
    });
    const result = await telegram.json().catch(() => ({}));
    if (!telegram.ok || !result.ok) {
      console.error("[MEDIA_UPLOAD_TELEGRAM_ERROR]", telegram.status, result.description || "Telegram upload failed");
      return res.status(502).json({ ok: false, error: result.description || "Telegram upload failed" });
    }

    return res.status(200).json({
      ok: true,
      message: {
        messageId: result.result?.message_id || null,
        fileId: (isAudio ? result.result?.audio?.file_id : result.result?.video?.file_id) || null,
        mediaType: isAudio ? "audio" : "video"
      }
    });
  } catch (error) {
    console.error("[MEDIA_UPLOAD_FAILED]", error);
    return res.status(500).json({ ok: false, error: String(error?.message || "Media relay failed") });
  }
}
