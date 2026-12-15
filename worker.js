// İstatistik sunucusu (Cloudflare Worker + D1). D1 bağlantısının adı: DB
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const reply = (data, status = 200) => Response.json(data, { status, headers: CORS });
const int = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });

    if (req.method === "POST" && path === "/api/submit") {
      let p;
      try { p = await req.json(); } catch { return reply({ error: "json" }, 400); }
      const ok = p && typeof p.id === "string" && /^[a-z0-9-]{8,40}$/.test(p.id)
        && /^[KEBY][01][01][ab]$/.test(p.r)
        && int(p.w, -6, 6) && int(p.d, -3, 3)
        && [p.k, p.e, p.b, p.y].every((v) => int(v, 0, 14)) && p.k + p.e + p.b + p.y === 14;
      if (!ok) return reply({ error: "data" }, 400);
      await env.DB.prepare(
        "INSERT OR REPLACE INTO results (id,r,w,d,k,e,b,y,l) VALUES (?,?,?,?,?,?,?,?,?)"
      ).bind(p.id, p.r, p.w, p.d, p.k, p.e, p.b, p.y, p.l === "en" ? "en" : "tr").run();
      return reply({ ok: true });
    }

    if (req.method === "GET" && path === "/api/stats") {
      const cols = { r: "r", w: "w", d: "d", K: "k", E: "e", B: "b", Y: "y" };
      const res = await env.DB.batch(Object.values(cols).map((c) =>
        env.DB.prepare(`SELECT ${c} AS v, COUNT(*) AS n FROM results GROUP BY ${c}`)));
      const g = {};
      Object.keys(cols).forEach((name, i) => {
        g[name] = Object.fromEntries(res[i].results.map((x) => [x.v, x.n]));
      });
      const { r: byResult, ...dist } = g;
      const total = Object.values(byResult).reduce((a, b) => a + b, 0);
      return reply({ total, byResult, dist });
    }
    return reply({ error: "not found" }, 404);
  },
};
