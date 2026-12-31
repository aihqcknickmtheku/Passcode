function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store, no-cache, must-revalidate"
    }
  });
}

function validOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

function parseEncryptedContent(content) {
  if (typeof content !== "string" || !content || content.length > 2_000_000) {
    throw new Error("Nội dung trống hoặc vượt giới hạn 2 MB.");
  }
  const encrypted = JSON.parse(content);
  for (const key of ["salt", "iv", "data"]) {
    if (typeof encrypted[key] !== "string" ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(encrypted[key])) {
      throw new Error("Gói mã hóa không hợp lệ.");
    }
  }
  if (atob(encrypted.salt).length !== 16 ||
      atob(encrypted.iv).length !== 12 ||
      atob(encrypted.data).length < 16) {
    throw new Error("Kích thước gói mã hóa không hợp lệ.");
  }
  return encrypted;
}

async function readLegacyContent(request) {
  const legacyUrl = new URL("/content.enc.txt", request.url);
  const response = await fetch(legacyUrl, { headers: { "cache-control": "no-cache" } });
  if (!response.ok) return null;
  const raw = await response.text();
  try {
    return parseEncryptedContent(raw);
  } catch {
    return null;
  }
}

export async function onRequestGet({ request, env }) {
  try {
    if (env.PASSCODE_DB) {
      const row = await env.PASSCODE_DB
        .prepare("SELECT payload FROM published_content WHERE id = 1")
        .first();
      if (row?.payload) {
        const payload = parseEncryptedContent(row.payload);
        return json(payload);
      }
    }
    // Backward-compatible bootstrap: serve the existing encrypted repo content
    // until the first successful publish has populated D1.
    const legacy = await readLegacyContent(request);
    if (legacy) return json(legacy);
    return json({ error: "Chưa có nội dung được xuất bản." }, 404);
  } catch (error) {
    return json({ error: error.message || "Không đọc được nội dung." }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!validOrigin(request)) return json({ error: "Origin không hợp lệ." }, 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Dữ liệu gửi lên không phải JSON hợp lệ." }, 400);
  }

  // Admin authentication is checked server-side; no admin password is shipped
  // in index.html or stored in browser localStorage.
  if (body?.action === "auth") {
    if (!env.PASSCODE_ADMIN_SECRET) {
      return json({ error: "Cloudflare chưa cấu hình Secret PASSCODE_ADMIN_SECRET." }, 503);
    }
    if (typeof body.passcode !== "string" ||
        body.passcode !== env.PASSCODE_ADMIN_SECRET) {
      return json({ error: "Mật khẩu Admin không đúng." }, 401);
    }
    return json({ ok: true });
  }

  if (!env.PASSCODE_ADMIN_SECRET) {
    return json({ error: "Cloudflare chưa cấu hình Secret PASSCODE_ADMIN_SECRET." }, 503);
  }
  if (request.headers.get("X-Admin-Passcode") !== env.PASSCODE_ADMIN_SECRET) {
    return json({ error: "Bạn không có quyền xuất bản nội dung." }, 401);
  }
  if (!env.PASSCODE_DB) {
    return json({ error: "Cloudflare chưa gắn D1 binding PASSCODE_DB." }, 503);
  }

  let encrypted;
  try {
    encrypted = parseEncryptedContent(body?.content);
  } catch (error) {
    return json({ error: error.message || "Gói mã hóa không hợp lệ." }, 400);
  }

  try {
    const payload = JSON.stringify(encrypted);
    await env.PASSCODE_DB.prepare(
      "INSERT INTO published_content (id, payload, updated_at) VALUES (1, ?, CURRENT_TIMESTAMP) " +
      "ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = CURRENT_TIMESTAMP"
    ).bind(payload).run();

    return json({ ok: true, updatedAt: new Date().toISOString() });
  } catch (error) {
    return json({ error: error.message || "Không thể lưu nội dung vào Cloudflare D1." }, 500);
  }
}
