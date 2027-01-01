// GET /api/leaderboard: công khai. POST: cần X-Admin-Token
export async function leaderboard(req, env, json) {
  const base = (env.SUPABASE_URL || '').replace(/\/$/, ''), key = env.SUPABASE_SERVICE_ROLE_KEY;
  // Thiếu cấu hình thì bỏ qua, không làm sập API
  if (!base || !key) return json({ configured: false, items: [] });
  const headers = { apikey: key, 'Content-Type': 'application/json' };
  // Khóa service_role kiểu cũ (JWT) cần thêm Authorization; khóa sb_secret_ thì không
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  const call = async (path, init = {}) => {
    const res = await fetch(`${base}/rest/v1/${path}`, { ...init, headers: { ...headers, ...init.headers }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error('supabase_' + res.status);
    return res;
  };
  try {
    if (req.method === 'GET') {
      const res = await call('leaderboard_ranked?select=username,score,rank,created_at&order=rank.asc,created_at.asc&limit=50');
      return json({ configured: true, items: await res.json() });
    }
    if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
    if (!env.ADMIN_TOKEN || req.headers.get('X-Admin-Token') !== env.ADMIN_TOKEN) return json({ error: 'unauthorized' }, 401);
    const body = await req.json().catch(() => null);
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const score = body?.score;
    if (username.length < 2 || username.length > 30 || !Number.isInteger(score) || score < 0 || score > 2147483647) return json({ error: 'invalid_input' }, 400);
    // Trùng username thì cập nhật điểm
    await call('leaderboard?on_conflict=username', { method: 'POST', body: JSON.stringify({ username, score }),
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
    return json({ ok: true });
  } catch (e) {
    console.warn('leaderboard', e.message);
    return json({ error: 'database_unavailable' }, 502);
  }
}
