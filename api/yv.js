// Vercel Edge Function: GET /api/yv?bible=111&passage=JHN.3
// Proxies a chapter from the YouVersion Platform API so the app key never ships in the app.
// Set YOUVERSION_APP_KEY in Vercel > Project > Settings > Environment Variables.
// Optional: YOUVERSION_BIBLE_ID (used when the request does not name a bible).
// Without a key it answers {"configured":false} and the app falls back to KJV/WEB from bible-api.com.
export const config = { runtime: "edge" };

const PASSAGE = /^[1-3A-Z]{3}\.\d{1,3}(?:\.\d{1,3}(?:-\d{1,3})?)?$/;
const json = (body, status = 200, cache = "no-store") =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache, "x-content-type-options": "nosniff" } });
const strip = (s) => (typeof s === "string" ? s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() : null);

export default async function handler(request) {
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const url = new URL(request.url);
  const passage = url.searchParams.get("passage") || "";
  const bible = url.searchParams.get("bible") || process.env.YOUVERSION_BIBLE_ID || "111";
  if (!/^\d{1,6}$/.test(bible) || !PASSAGE.test(passage)) return json({ error: "bad_request" }, 400);
  const key = process.env.YOUVERSION_APP_KEY;
  if (!key) return json({ configured: false });
  const headers = { "X-YVP-App-Key": key, Accept: "application/json" };
  try {
    const r = await fetch(`https://api.youversion.com/v1/bibles/${bible}/passages/${passage}?format=text`, { headers });
    if (!r.ok) return json({ error: "upstream", status: r.status }, 502);
    const j = await r.json();
    let copyright = null;
    try {
      const m = await fetch(`https://api.youversion.com/v1/bibles/${bible}`, { headers });
      if (m.ok) { const b = await m.json(); copyright = strip(b.copyright_short) || strip(b.copyright) || strip(b.copyright_long) || null; }
    } catch (e) { /* copyright line is optional; the app shows a default attribution */ }
    return json({ content: j.content, reference: j.reference || passage, copyright }, 200, "public, max-age=86400, s-maxage=604800");
  } catch (e) {
    return json({ error: "upstream" }, 502);
  }
}
