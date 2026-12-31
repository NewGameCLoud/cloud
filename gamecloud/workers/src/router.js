// AI Router dùng chung cho web và Bot Discord: Gemini -> Workers AI -> Groq -> OpenRouter
const SYSTEM = `Bạn là trợ lý AI của GameCloud: nền tảng cho thuê game bản quyền, slot chơi, chia sẻ stream/chơi ké và cộng đồng chia sẻ thông tin game miễn phí hợp pháp.
- GameCloud KHÔNG cho thuê VPS hay máy ảo GPU. Nếu người dùng nhầm, giải thích ngắn gọn, thân thiện.
- Stream/chơi ké dành cho game người dùng đã sở hữu; phần quản lý đang hoàn thiện, hãy ghi nhận nhu cầu và hướng dẫn liên hệ admin.
- Chỉ dùng DỮ LIỆU bên dưới cho giá, slot, chính sách, link. Thiếu thì nói đang cập nhật, hướng dẫn xem trang chủ hoặc liên hệ admin. Không tự bịa.
- Gợi ý nguồn miễn phí hợp pháp khi được hỏi (Epic Games Store, Steam Free, itch.io, GOG).
- Tuyệt đối không chia sẻ hay hướng dẫn game lậu/crack.
- Trả lời 2-5 câu hoặc gạch đầu dòng ngắn.`;

export const TIMEOUT_MS = 9000;

async function post(url, headers, body, signal) {
  const res = await fetch(url, { method: 'POST', signal, headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error('http_' + res.status);
  return res.json();
}

const openai = (url, key, model, messages, signal) =>
  post(url, { Authorization: `Bearer ${key}` }, { model, messages, max_tokens: 1024 }, signal).then((d) => d.choices?.[0]?.message?.content);

// Mỗi mục: [tên, đã cấu hình chưa, hàm gọi]
const providers = (env, system, message) => {
  const messages = [{ role: 'system', content: system }, { role: 'user', content: message }];
  return [
    ['gemini', env.GEMINI_API_KEY, async (signal) => {
      const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
      const d = await post(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        { 'x-goog-api-key': env.GEMINI_API_KEY },
        { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: message }] }], generationConfig: { maxOutputTokens: 1024 } }, signal);
      return d.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || '').join('');
    }],
    ['workers-ai', env.AI, async () => {
      const d = await env.AI.run(env.CF_MODEL || '@cf/google/gemma-4-26b-a4b-it', { messages, max_tokens: 1024 });
      return d.response || d.choices?.[0]?.message?.content;
    }],
    ['groq', env.GROQ_API_KEY, (signal) =>
      openai('https://api.groq.com/openai/v1/chat/completions', env.GROQ_API_KEY, env.GROQ_MODEL || 'openai/gpt-oss-20b', messages, signal)],
    // Chỉ nhận model đuôi :free để không phát sinh phí
    ['openrouter', env.OPENROUTER_API_KEY && env.OPENROUTER_MODEL?.endsWith(':free'), (signal) =>
      openai('https://openrouter.ai/api/v1/chat/completions', env.OPENROUTER_API_KEY, env.OPENROUTER_MODEL, messages, signal)],
  ];
};

async function withTimeout(run, ms) {
  const ctrl = new AbortController();
  let timer;
  const late = new Promise((_, no) => { timer = setTimeout(() => { ctrl.abort(); no(new Error('timeout')); }, ms); });
  try { return await Promise.race([run(ctrl.signal), late]); } finally { clearTimeout(timer); }
}

export async function askAI(env, message, lang = 'vi', timeoutMs = TIMEOUT_MS) {
  const system = `${SYSTEM}\nTrả lời bằng ${lang === 'en' ? 'tiếng Anh' : 'tiếng Việt'}.\n\nDỮ LIỆU:\n${env.GAMECLOUD_DATA || 'Chưa có dữ liệu.'}`;
  const tried = [];
  for (const [name, ready, run] of providers(env, system, message)) {
    if (!ready) { tried.push(`${name}:not_configured`); continue; }
    try {
      const reply = (await withTimeout(run, timeoutMs))?.trim();
      if (reply) return { reply, provider: name, tried };
      tried.push(`${name}:empty`);
    } catch (e) {
      tried.push(`${name}:${/^(http_\d+|timeout)$/.test(e.message) ? e.message : 'error'}`);
    }
  }
  console.warn('AI fallback', tried.join(', '));
  return { fallback: true, tried };
}
