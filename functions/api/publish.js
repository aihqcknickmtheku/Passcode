const table = db => db.prepare(
  "CREATE TABLE IF NOT EXISTS content (id INTEGER PRIMARY KEY, body TEXT)").run();

export async function onRequestPost({request, env}) {
  try {
    const {content} = await request.json();
    if (!content) return Response.json({error: "Nội dung trống"}, {status: 400});
    await table(env.PASSCODE_DB);
    await env.PASSCODE_DB.prepare(
      "INSERT OR REPLACE INTO content (id, body) VALUES (1, ?)").bind(content).run();
    return Response.json({commit: "đã lưu vào D1"});
  } catch (e) {
    return Response.json({error: e.message}, {status: 500});
  }
}

export async function onRequestGet({request, env}) {
  await table(env.PASSCODE_DB);
  const row = await env.PASSCODE_DB.prepare(
    "SELECT body FROM content WHERE id = 1").first();
  if (row) return new Response(row.body, {headers: {"Cache-Control": "no-store"}});
  return env.ASSETS.fetch(new URL("/content.enc.txt", request.url));
}
