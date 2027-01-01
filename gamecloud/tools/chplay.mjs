// Đọc top game miễn phí Google Play VN (thư viện không chính thức, có thể hỏng khi Google đổi trang)
import gplay from 'google-play-scraper';
import { writeFileSync } from 'node:fs';
const list = await gplay.list({ collection: gplay.collection.TOP_FREE, category: gplay.category.GAME, country: 'vn', lang: 'vi', num: 20, fullDetail: true });
if (list.length < 10) throw new Error('Danh sách quá ngắn, giữ file cũ');
const apps = list.map((a) => ({ name: a.title, dev: a.developer, cat: a.genre || 'Game', id: a.appId, icon: a.icon }));
writeFileSync('web/data/chplay.json', JSON.stringify({ date: new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }), apps }));

// Game hot: PC = chơi nhiều nhất trên Steam, mobile = top miễn phí Google Play
const json = async (u) => (await fetch(u)).json();
const ranks = (await json('https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/')).response.ranks;
const pc = [];
for (const { appid } of ranks.slice(0, 20)) {
  const d = (await json(`https://store.steampowered.com/api/appdetails?appids=${appid}&cc=vn`))[appid];
  if (d?.success && d.data.type === 'game') pc.push({ name: d.data.name, img: d.data.header_image, url: `https://store.steampowered.com/app/${appid}` });
  if (pc.length === 8) break;
}
if (pc.length < 8) throw new Error('Steam trả thiếu, giữ file cũ');
const month = new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', month: '2-digit', year: 'numeric' });
const mobile = apps.slice(0, 8).map((a) => ({ name: a.name, img: a.icon, url: `https://play.google.com/store/apps/details?id=${a.id}` }));
writeFileSync('web/data/hot.json', JSON.stringify({ month, pc, mobile }));
