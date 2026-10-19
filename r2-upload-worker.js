/**
 * Passcode R2 media uploader.
 * Cloudflare Worker environment:
 *   MEDIA_BUCKET       R2 bucket binding
 *   R2_UPLOAD_TOKEN    Secret; never commit this value
 *   PUBLIC_BASE_URL    Public R2 URL, e.g. https://pub-xxxx.r2.dev
 */
const ALLOWED_TYPES = new Set([
  "image/jpeg", "image/png", "image/webp", "image/gif", "image/avif",
  "video/mp4", "video/webm", "video/ogg", "video/quicktime",
  "audio/mpeg", "audio/mp4", "audio/aac", "audio/wav", "audio/ogg", "audio/flac", "audio/webm"
]);
const MAX_BYTES = 100 * 1024 * 1024;

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Filename",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders() }
  });
}
function extensionFrom(name, mime) {
  const ext = (name.split(".").pop() || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const allowed = new Set(["jpg","jpeg","png","webp","gif","avif","mp4","webm","ogg","mov","mp3","m4a","aac","wav","flac"]);
  if (allowed.has(ext)) return ext;
  const byMime = {
    "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp", "image/gif":"gif", "image/avif":"avif",
    "video/mp4":"mp4", "video/webm":"webm", "video/ogg":"ogg", "video/quicktime":"mov",
    "audio/mpeg":"mp3", "audio/mp4":"m4a", "audio/aac":"aac", "audio/wav":"wav",
    "audio/ogg":"ogg", "audio/flac":"flac", "audio/webm":"webm"
  };
  return byMime[mime] || "bin";
}
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders() });
    if (request.method !== "POST") return json({ error: "Use POST to upload one media file." }, 405);
    if (!env.MEDIA_BUCKET || !env.R2_UPLOAD_TOKEN || !env.PUBLIC_BASE_URL) {
      return json({ error: "Worker setup is incomplete. Check MEDIA_BUCKET binding, R2_UPLOAD_TOKEN secret and PUBLIC_BASE_URL variable." }, 500);
    }
    const auth = request.headers.get("Authorization") || "";
    const supplied = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!supplied || supplied !== env.R2_UPLOAD_TOKEN) return json({ error: "Unauthorized. Check the R2 upload token." }, 401);

    const mime = (request.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
    if (!ALLOWED_TYPES.has(mime)) return json({ error: "File type is not allowed. Use a common image, video or audio format." }, 415);
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > MAX_BYTES) return json({ error: "File is larger than 100 MB. Compress it or use a smaller file." }, 413);
    if (!request.body) return json({ error: "No file data received." }, 400);

    const originalName = (request.headers.get("X-Filename") || "media").replace(/[\r\n]/g, "").slice(0, 180);
    const ext = extensionFrom(originalName, mime);
    const key = new Date().toISOString().slice(0, 10) + "-" + crypto.randomUUID() + "." + ext;
    try {
      await env.MEDIA_BUCKET.put(key, request.body, {
        httpMetadata: { contentType: mime, cacheControl: "public, max-age=31536000, immutable" },
        customMetadata: { originalName: originalName.slice(0, 160) }
      });
      const base = env.PUBLIC_BASE_URL.replace(/\/+$/, "");
      return json({ ok: true, key, url: base + "/" + key, name: originalName, size: length, type: mime });
    } catch (error) {
      return json({ error: "R2 upload failed. Check the bucket binding and account limits." }, 500);
    }
  }
};
