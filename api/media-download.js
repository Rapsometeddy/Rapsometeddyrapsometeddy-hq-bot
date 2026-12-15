const TELEGRAM_API = "https://api.telegram.org/bot";
export const config = { api: { bodyParser: false }, maxDuration: 60 };

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  const expected = process.env.CONTENT_MACHINE_RENDER_SECRET;
  if (!expected || req.headers["x-render-secret"] !== expected) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }
  const token = process.env.BOT_TOKEN;
  if (!token) return res.status(503).json({ ok: false, error: "HQ Bot token is not configured" });
  const fileId = String(req.headers["x-telegram-file-id"] || req.query?.file_id || "");
  if (!fileId || fileId.length > 2048) return res.status(400).json({ ok: false, error: "A valid Telegram file_id is required" });
  try {
    const metaResponse = await fetch(TELEGRAM_API + token + "/getFile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ file_id: fileId }),
      signal: AbortSignal.timeout(15000)
    });
    const meta = await metaResponse.json().catch(() => ({}));
    if (!metaResponse.ok || !meta.ok || !meta.result?.file_path) {
      return res.status(502).json({ ok: false, error: meta.description || "Telegram could not locate the audio file" });
    }
    const fileResponse = await fetch("https://api.telegram.org/file/bot" + token + "/" + meta.result.file_path, {
      signal: AbortSignal.timeout(30000)
    });
    if (!fileResponse.ok) return res.status(502).json({ ok: false, error: "Telegram audio download failed (" + fileResponse.status + ")" });
    const bytes = Buffer.from(await fileResponse.arrayBuffer());
    if (!bytes.length || bytes.length > 10 * 1024 * 1024) return res.status(413).json({ ok: false, error: "Audio is empty or exceeds the 10 MB limit" });
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", String(bytes.length));
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(bytes);
  } catch (error) {
    console.error("[MEDIA_DOWNLOAD_FAILED]", error);
    return res.status(500).json({ ok: false, error: String(error?.message || "Media download failed") });
  }
}
