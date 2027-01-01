// Trang chi tiết game: bấm vào thẻ ở mục Game hot
(()=>{
// Điền địa chỉ Worker (.../api/game) để lấy mô tả, ảnh và cấu hình trực tiếp từ Steam
const GAME_API='';
// [hãng, thể loại vi, thể loại en, giới thiệu vi, giới thiệu en]
const INFO={
'Counter-Strike 2':['Valve','Bắn súng chiến thuật','Tactical shooter','Hai đội 5 người thay phiên đặt và gỡ bom, thắng nhờ ngắm chuẩn và phối hợp.','Two teams of five plant and defuse bombs; aim and teamwork win.'],
'Path of Exile 2':['Grinding Gear Games','Nhập vai hành động','Action RPG','Chiến đấu, nhặt trang bị và tự xây dựng nhân vật theo nhiều hướng.','Fight, collect loot and build your character in many ways.'],
'Dota 2':['Valve','MOBA','MOBA','Đội 5 người chọn tướng, đẩy đường và phá công trình chính của đối phương.','Five heroes per team push lanes and destroy the enemy Ancient.'],
'PUBG: Battlegrounds':['KRAFTON','Sinh tồn bắn súng','Battle royale','Nhảy xuống đảo, gom đồ và trụ lại cuối cùng khi vòng an toàn thu hẹp.','Drop in, loot and be the last standing as the zone shrinks.'],
'Apex Legends':['Respawn','Sinh tồn bắn súng','Battle royale','Chơi theo tổ đội, mỗi nhân vật có kỹ năng riêng.','Squad battle royale where each legend has abilities.'],
'Slay the Spire 2':['Mega Crit','Thẻ bài leo tháp','Deck-building roguelike','Ghép bộ bài trong lúc leo tháp, mỗi lượt chơi một khác.','Build a deck while climbing; every run differs.'],
'War Thunder':['Gaijin Entertainment','Chiến đấu xe và máy bay','Vehicle combat','Điều khiển máy bay, xe tăng và tàu chiến trong các trận đối kháng.','Command aircraft, tanks and ships in online battles.'],
'Warhammer 40,000: Dawn of War IV':['King Art Games','Chiến thuật thời gian thực','Real-time strategy','Xây căn cứ, điều quân và giao chiến trong thế giới Warhammer 40,000.','Build bases and command armies in the Warhammer 40,000 universe.'],
'Free Fire':['Garena','Sinh tồn bắn súng','Battle royale','Trận sinh tồn ngắn, hợp với điện thoại.','Short battle royale matches made for phones.'],
'Liên Quân Mobile':['Garena','MOBA','MOBA','Đấu đội 5 người, mỗi trận khá ngắn.','Quick 5v5 team battles.'],
'Roblox':['Roblox Corporation','Nền tảng nhiều trò chơi','Game platform','Chơi và tự tạo trò chơi cùng cộng đồng.','Play and create games with a community.'],
'Block Blast!':['Hungry Studio','Giải đố','Puzzle','Xếp khối vào bảng để xóa hàng và cột.','Place blocks to clear rows and columns.'],
'Delta Force':['Team Jade','Bắn súng','Shooter','Bắn súng chiến thuật theo tổ đội.','Squad-based tactical shooter.'],
'FC Mobile':['EA Sports','Bóng đá','Football','Xây đội hình cầu thủ và thi đấu.','Build a squad and play matches.'],
'PUBG Mobile':['KRAFTON, Tencent','Sinh tồn bắn súng','Battle royale','Bản điện thoại của PUBG.','The phone version of PUBG.'],
'Tốc Chiến':['Riot Games','MOBA','MOBA','Liên Minh Huyền Thoại bản rút gọn cho điện thoại.','League of Legends rebuilt for mobile.']};
const root=document.documentElement,T=(vi,en)=>root.lang=='en'?en:vi;
const el=(tag,cls,text,props)=>Object.assign(document.createElement(tag),{className:cls||'',textContent:text??''},props);
const link=(text,href,cls)=>el('a',cls,text,{href,target:'_blank',rel:'noopener'});
const dlg=el('dialog','reader');document.body.append(dlg);
dlg.addEventListener('close',()=>dlg.replaceChildren());
function open({game,kind,url}){
  const info=INFO[game],m=/store\.steampowered\.com\/app\/(\d+)/.exec(url||''),id=kind=='pc'?(m?.[1]||gcSteam[game]):null,q=encodeURIComponent(game);
  const cover=el('span','cover');cover.append(el('b','',game));gcArt(cover,game);
  const more=el('div'),links=el('p','links');
  if(kind=='pc')links.append(link(T('Trang game trên Steam','Steam store page'),id?`https://store.steampowered.com/app/${id}/`:'https://store.steampowered.com/search/?term='+q,'btn'));
  else links.append(link('Google Play','https://play.google.com/store/search?c=apps&q='+q,'btn'));
  links.append(link(T('Video hướng dẫn trên YouTube','Guides on YouTube'),'https://www.youtube.com/results?search_query='+encodeURIComponent(T('cách chơi ','how to play ')+game)));
  dlg.replaceChildren(el('button','x','✕',{type:'button',onclick:()=>dlg.close()}),cover,el('h3','',game),
    el('small','',info?`${info[0]} · ${T(info[1],info[2])} · ${kind=='pc'?'PC':'Mobile'}`:(kind=='pc'?'PC':'Mobile')),
    el('p','',info?T(info[3],info[4]):T('Chưa có giới thiệu. Xem trên trang cửa hàng.','No description yet. See the store page.')),links,more);
  // Khung chính thức của Steam: giới thiệu và giá hiện tại
  if(id)more.append(el('iframe','steam','',{src:`https://store.steampowered.com/widget/${id}/`,title:'Steam: '+game,loading:'lazy'}));
  if(id&&GAME_API)fetch(`${GAME_API}?id=${id}&lang=${T('vietnamese','english')}`).then(r=>r.ok?r.json():null).then(d=>{if(!d?.name||!more.isConnected)return;
    const shots=el('div','shots');shots.append(...(d.screenshots||[]).map(src=>el('img','','',{src,alt:game,loading:'lazy'})));
    more.append(el('p','',d.about),el('small','',[d.developer,d.genres,d.released].filter(Boolean).join(' · ')),shots,el('h4','',T('Cấu hình tối thiểu','Minimum requirements')),el('p','req',d.requirements))}).catch(()=>{});
  if(!dlg.open)dlg.showModal();
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-game]');if(!a||e.ctrlKey||e.metaKey)return;e.preventDefault();open(a.dataset)});
})();
