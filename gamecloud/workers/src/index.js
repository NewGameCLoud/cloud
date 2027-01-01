import { askAI } from './router.js';
import { leaderboard } from './leaderboard.js';

// API Gateway: /api/health, /api/summarize, /api/rank
export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    // ALLOWED_ORIGIN có thể chứa nhiều domain, cách nhau bằng dấu phẩy
    const allowed = (env.ALLOWED_ORIGIN || '').split(',').map((o) => o.trim()).filter(Boolean).includes(origin);
    const cors = allowed
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Admin-Token',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
      : {};
    const json = (body, status = 200) => Response.json(body, { status, headers: cors });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const { pathname } = new URL(req.url);
    if (pathname === '/api/health') return json({ ok: true });
    if (pathname === '/api/leaderboard') return leaderboard(req, env, json);
    if (pathname === '/api/game') {
      const q = new URL(req.url).searchParams, id = q.get('id') || '', l = q.get('lang') === 'english' ? 'english' : 'vietnamese';
      if (!/^\d{1,8}$/.test(id)) return json({ error: 'bad_id' }, 400);
      try {
        const r = await fetch(`https://store.steampowered.com/api/appdetails?appids=${id}&l=${l}&cc=vn`, { cf: { cacheTtl: 3600, cacheEverything: true } });
        const d = (await r.json())[id].data;
        const text = (s) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        return json({ name: d.name, about: text(d.short_description), developer: (d.developers || []).join(', '),
          genres: (d.genres || []).map((g) => g.description).join(', '), released: d.release_date?.date,
          screenshots: (d.screenshots || []).slice(0, 4).map((s) => s.path_thumbnail), requirements: text(d.pc_requirements?.minimum) });
      } catch { return json({ error: 'upstream_unavailable' }, 502); }
    }
    if (pathname === '/api/hot') {
      // Tự cập nhật: Steam bán chạy + game miễn phí hàng đầu trên App Store VN, lưu đệm 6 giờ
      try {
        const get = (u) => fetch(u, { cf: { cacheTtl: 21600, cacheEverything: true } }).then((r) => r.json());
        const [steam, apple] = await Promise.all([
          get('https://store.steampowered.com/api/featuredcategories?cc=vn'),
          get('https://itunes.apple.com/vn/rss/topfreeapplications/limit=8/genre=6014/json'),
        ]);
        const seen = new Set();
        const pc = steam.top_sellers.items.filter((g) => !seen.has(g.id) && seen.add(g.id)).slice(0, 8)
          .map((g) => ({ name: g.name, img: g.header_image, url: `https://store.steampowered.com/app/${g.id}` }));
        const mobile = apple.feed.entry.map((e) => ({ name: e['im:name'].label, img: e['im:image'].at(-1).label, url: e.id.label }));
        return json({ pc, mobile });
      } catch { return json({ error: 'upstream_unavailable' }, 502); }
    }
    if (req.method !== 'POST' || !['/api/summarize', '/api/rank', '/api/chat'].includes(pathname)) return json({ error: 'not_found' }, 404);

    // Chat: khách từ web của mình, hoặc Bot Discord có X-Bot-Token
    if (pathname === '/api/chat') {
      const isBot = env.BOT_TOKEN && req.headers.get('X-Bot-Token') === env.BOT_TOKEN;
      if (!isBot && !allowed) return json({ error: 'forbidden' }, 403);
      const raw = await req.text();
      if (raw.length > 3000) return json({ error: 'too_large' }, 413);
      let body;
      try { body = JSON.parse(raw); } catch { return json({ error: 'bad_json' }, 400); }
      const message = typeof body?.message === 'string' ? body.message.trim() : '';
      if (!message) return json({ error: 'empty_message' }, 400);
      return json(await askAI(env, message.slice(0, 2000), body.lang));
    }

    // Chỉ người đã đăng nhập Supabase mới được gọi AI
    const auth = req.headers.get('Authorization') || '';
    if (!auth.startsWith('Bearer ')) return json({ error: 'unauthorized' }, 401);
    try {
      const user = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { Authorization: auth, apikey: env.SUPABASE_ANON_KEY } });
      if (!user.ok) return json({ error: 'unauthorized' }, 401);

      const body = await req.text();
      if (body.length > 50_000) return json({ error: 'too_large' }, 413);
      const ai = await fetch(env.AI_URL + pathname.replace('/api', ''), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Internal-Token': env.INTERNAL_TOKEN },
        body,
      });
      return new Response(ai.body, { status: ai.status, headers: { ...cors, 'Content-Type': 'application/json' } });
    } catch {
      return json({ error: 'upstream_unavailable' }, 502);
    }
  },
};
