// Bot Discord dùng chung /api/chat. Tag bot kèm câu hỏi
import { Client, Events, GatewayIntentBits } from 'discord.js';

const { DISCORD_TOKEN, CHAT_API, BOT_TOKEN } = process.env;
if (!DISCORD_TOKEN || !CHAT_API || !BOT_TOKEN) throw new Error('Thiếu DISCORD_TOKEN, CHAT_API hoặc BOT_TOKEN');

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

client.on(Events.MessageCreate, async (msg) => {
  if (msg.author.bot || !msg.mentions.users.has(client.user.id)) return;
  const message = msg.content.replace(/<@!?\d+>/g, '').trim();
  if (!message) return;
  let reply = 'Trợ lý đang bận, bạn liên hệ admin giúp mình nha.';
  try {
    await msg.channel.sendTyping();
    const r = await fetch(CHAT_API, { method: 'POST', signal: AbortSignal.timeout(40000),
      headers: { 'Content-Type': 'application/json', 'X-Bot-Token': BOT_TOKEN }, body: JSON.stringify({ message }) });
    const d = await r.json();
    if (r.ok && d.reply) reply = d.reply;
  } catch (e) { console.warn('chat_failed', e.name); }
  await msg.reply({ content: reply.slice(0, 2000), allowedMentions: { parse: [], repliedUser: true } }).catch(() => console.warn('send_failed'));
});

client.login(DISCORD_TOKEN);
