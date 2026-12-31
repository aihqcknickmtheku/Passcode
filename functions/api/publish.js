const OWNER = "aihqcknickmtheku";
const REPO = "Passcode";
const FILE_PATH = "content.enc.txt";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.GITHUB_TOKEN) return json({ error: "Máy chủ chưa được cấu hình GITHUB_TOKEN." }, 503);
  const origin = request.headers.get("Origin");
  const url = new URL(request.url);
  if (origin && new URL(origin).host !== url.host) return json({ error: "Origin không hợp lệ." }, 403);

  let body;
  try { body = await request.json(); } catch { return json({ error: "Dữ liệu gửi lên không phải JSON hợp lệ." }, 400); }
  const content = body && typeof body.content === "string" ? body.content : "";
  if (!content || content.length > 2_000_000) return json({ error: "Nội dung trống hoặc vượt giới hạn 2 MB." }, 413);

  let encrypted;
  try {
    encrypted = JSON.parse(content);
    for (const key of ["salt", "iv", "data"]) {
      if (typeof encrypted[key] !== "string" || !/^[A-Za-z0-9+/]+=*$/.test(encrypted[key])) throw new Error("invalid");
    }
    if (atob(encrypted.salt).length !== 16 || atob(encrypted.iv).length !== 12 || atob(encrypted.data).length < 16) throw new Error("invalid");
  } catch {
    return json({ error: "Gói mã hóa không hợp lệ." }, 400);
  }

  const headers = {
    "Accept": "application/vnd.github+json",
    "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json"
  };
  const api = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`;
  try {
    const current = await fetch(api, { headers });
    if (!current.ok) throw new Error("Không đọc được file hiện tại trên GitHub (" + current.status + ").");
    const file = await current.json();
    const bytes = new TextEncoder().encode(content);\n    let binary = "";\n    for (let offset = 0; offset < bytes.length; offset += 0x8000) {\n      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));\n    }\n    const encoded = btoa(binary);
    const update = await fetch(api, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: "Update Passcode encrypted content",
        content: encoded,
        sha: file.sha
      })
    });
    const result = await update.json();
    if (!update.ok) {
      const status = update.status === 409 || update.status === 422 ? 409 : 502;
      return json({ error: status === 409 ? "File vừa được người khác cập nhật. Tải lại trang rồi thử lưu lại." : "GitHub từ chối cập nhật: " + (result.message || update.status) }, status);
    }
    return json({ ok: true, commit: result.commit?.sha || null });
  } catch (error) {
    return json({ error: error.message || "Lỗi máy chủ khi cập nhật GitHub." }, 502);
  }
}
