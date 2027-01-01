(()=>{
// Top game miễn phí Google Play VN ngày 20/12/2026 (Similarweb). data/chplay.json mới hơn sẽ thay thế
const RAW=`Free Fire VN|Thiên Bình|Hành động|com.garena.ffvn
Cube Solver|Battery Stats Saver|Giải đố|com.aseemsalim.puzzlesolver.rcs
Roblox VN|VNGGames|Mô phỏng|com.roblox.client.vnggames
Drag Bike 201m Sunmori|Mari Berkembang|Đua xe|com.MariBerkembang.DragBike201mSunmori
Block Blast!|Funtap|Giải đố|com.blockblast.vn
Cube Solver|LOLAGRE|Giải đố|com.jeffprod.cubesolver
Steal Escape: Egg Speed|H2T Global|Thông thường|com.Steal.Escape.Egg.Speed
Duck Survival: Đại Chiến Zombie|Ánh Sáng Mới|Chiến thuật|com.mrtgd2vn.google
Liên Quân Mobile|Vietnam Esports|Hành động|com.garena.game.kgvn
My KeyCap ASMR Clicker|SayGames|Mô phỏng|com.playstrom.keycap
Rhythm Tiles: Pop Songs|Agile Lion|Thông thường|com.piano.music.rhythm.tiles.games
Rubik's Cube Solver|JedyApps|Giải đố|com.rubikscube.cubesolver.speedcube
Free Fire: Winterlands|Garena|Hành động|com.dts.freefireth
Chiến Thú Hỗn Chiến|Gamota|Thông thường|com.farlightgames.pgame.gp.vn
Cube Solver - Cube Scanner|EZTech|Giải đố|com.ezt.scanner3d.cubegame
Delta Force Vietnam|Hoa Thái|Hành động|com.garena.game.dfvn
Chess Master|One Way Street|Cờ bàn|st.ows.chess
Steal Eggs: Monster Escape|H2T Global|Thông thường|com.Steal.Eggs.Monster.Escape
Free Fire MAX|Garena|Hành động|com.dts.freefiremax
Mobile Legends: Bang Bang FT|Funtap|Hành động|com.hhgame.mlbbvn`;
let apps=RAW.split('\n').map(l=>{const[name,dev,cat,id]=l.split('|');return{name,dev,cat,id}}),date='20/12/2026',cat='',q='',menu=false;
const ICON={"com.garena.ffvn": "YfHqOOkuF9g5V7W3GEXqdk-BxirUaJHdT7HPQLacw0_QTUtKLjUBmC7oQii1qTBob-0kRPKA2CI5N4PQEL0T_g", "com.aseemsalim.puzzlesolver.rcs": "D8F39f3EhTElUOh2NX4q8-YXEW05YakLgto8gkeRnqqWmlqgLlj4gxO4lL-a6FMY5ZpYZYh-3aA5bQSzWoMa", "com.roblox.client.vnggames": "znfYm6Fx1X5fSkPO1bOoqH9DPS1dP7fATvjlc7bXHIxzf82BlhfWp_JbUkz88gIiHBWvq56VW6ytpfEblza5hg", "com.MariBerkembang.DragBike201mSunmori": "thnWWXoIVbYjwO9TUmMypdLCkG_yMG8EAQLZjfoCv2e7YDbXwlpU05zMqpinPDCEY8O_feWDCZDAxV5b51mWCg", "com.blockblast.vn": "Abzm9CjXi_DZjGzalQqVFMNZL8Wcx4uxtT5wcGOBaclbjvb3UYA2Bi6s6ff2SFRktdXehBsocFKkGUeIffUkLg", "com.jeffprod.cubesolver": "LgVoi5xD9WDswkXhpBXd85Ad1SE_e98uH2LYvOC2e6ls5T4yusM23VRs4gJcqJo70dg7LkG03WvqvyNSjWXdkw", "com.garena.game.kgvn": "29k6AAX1NYWPdnRmVm86NgvDlywy9o3TnNBJrbHWm3emdLB2dGrxdgc05f621I1kMVSph8U1igCpx3XTdS8blQ", "com.playstrom.keycap": "5lCMnDVbSAa3J46w9bLts9nC6vJJ0M8M_gTjFG5IWzRzKXbp0n2vkHws4BxOdMmPQT4jor8R00M6ilQ6bahldw", "com.piano.music.rhythm.tiles.games": "37AfBr9dajP_6Hd8xi3O6d98Xq8UuzuWrDeZk1bS2QbkWPHzzNu4Uz9mbl32GwX5J92C-83z_qRBTp-4ccXsqg", "com.rubikscube.cubesolver.speedcube": "xmWZtfLPYZr9y85gFMmgGH2_wZuHpf30r3XXFfngJr_vmiZH16GqoPOEI3oBnKUGGyY-nHi9SDhfVLTycssbBgU", "com.garena.game.dfvn": "5SnhFRnVUY2Bc2omNykq9dqWPxNuKMYA93qifVn6I8Ik-k7Xvwi8cWRQbY3_hI39WsjoV4_UiC7_4UyLjt_RH8g", "st.ows.chess": "e1SfdEF1a5Ev8B0QXj-vhz8E4zXh64emuzOZdgayZVO0pXendjLUkSx-dZxWVRzPSNpXS01wPw_vbMXIiiv7_g", "com.dts.freefiremax": "SA6-aSxyzBv_oVtx0ktCNmfzgHQ5BqIyg_t7G2m--eKmDpSNk9T_IdLYUeR2tI_LlRONwFhXRT7JaYn_ZsH6vxI", "com.hhgame.mlbbvn": "4HyaDSkn-UqcWLbULDikOb8uWWfCa3AIXj5O72vw-DWklfvEbEhV8AUGc-Go8K8ADnnlLr_NO-sOH7iT6utisw"};Object.assign(ICON,{"com.Steal.Escape.Egg.Speed": "pcsb/AEecphb3I7seD0AolD1XUfwtbyWX9iupaSmn9-sWLZa7Jx0ysBEl-eyhYuAo66aVKBM1aRT98EhiuqdZzKKXfwY9Egme5GtSqw", "com.mrtgd2vn.google": "pcsb/AEecphYXcgpzmLdW_W1MKNljo5J-pKQi1Om_-QMpKW9SM0XI0oJTnfnpWgXzbgHWddLUHzC1XSVBKHE5mLdGdx6CuVywr-MKDW0", "com.dts.freefireth": "pcsb/AEecphahcYvDOj9TY2n_Ow0PghMcPHDcOiya9n_yZAhusS4JmV60NpgnRx7omoGLwODEObmeX7WX2lsFvhIDBE-1bPysttMqviE", "com.farlightgames.pgame.gp.vn": "4jqlQy1U9Exg4AUsLZACBCcdiJXvbFGp4quP2MHMzlG05oRrIORpfRQmZz3qchnPK70KqA7aKCDhQwMt3u0Qgf0", "com.ezt.scanner3d.cubegame": "zQwK810Aih317StMskqILJi7OyI6dXJCJQvXmHUqOIo6wJENaw8mTfJTDMDqvA0LpfDI03LekyOIJ4T53Gsr", "com.Steal.Eggs.Monster.Escape": "pcsb/AEecphY7PeWfs5vX5c2ow2c9PBXci3XMTJFiudfooqjuFQekD5ZDI95o8fx3hsJOrCaqdsqvcV79Degr_l6IIE5WAniHVqDcNxE"});
apps.forEach(a=>{if(ICON[a.id])a.icon='https://play-lh.googleusercontent.com/'+ICON[a.id]+'=s180'});
const EN={'Hành động':'Action','Giải đố':'Puzzle','Mô phỏng':'Simulation','Đua xe':'Racing','Thông thường':'Casual','Chiến thuật':'Strategy','Cờ bàn':'Board'};
const box=document.getElementById('chbox'),root=document.documentElement;
const T=(vi,en)=>root.lang=='en'?en:vi,C=c=>T(c,EN[c]||c);
const el=(tag,cls,text,props)=>Object.assign(document.createElement(tag),{className:cls||'',textContent:text??''},props);
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const hue=s=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))%360,0);
let rows,side;
function list(){
  const found=apps.map((a,i)=>({...a,rank:i+1})).filter(a=>(!cat||a.cat==cat)&&plain(a.name+' '+a.dev+' '+a.cat+' '+(EN[a.cat]||'')).includes(plain(q.trim())));
  rows.replaceChildren(...found.map(a=>{
    const li=el('li'),ic=el('span','ic',a.name[0]),info=el('span','info');
    ic.style.background=`hsl(${hue(a.id)} 70% 38%)`;
    const mine=gcSaved()[a.name];if(mine)a.icon=mine;
    if(/^(https:|data:image)/.test(a.icon||''))ic.replaceChildren(el('img','','',{src:a.icon,alt:'',referrerPolicy:'no-referrer',onerror:e=>{ic.replaceChildren(a.name[0]);gcStore(a.name).then(u=>u&&ic.replaceChildren(el('img','','',{src:u,alt:''})))}}));
    info.append(el('b','',a.name),el('small','',a.dev+' · '+C(a.cat)));
    li.append(el('em','',a.rank),ic,info,el('a','btn',T('Tải','Get'),{href:'https://play.google.com/store/apps/details?id='+encodeURIComponent(a.id),target:'_blank',rel:'noopener'}));
    return li}));
  if(!found.length){const g=el('li');g.append(el('a','',T('Không có trong top. Tìm trên Google Play','Not in the top list. Search Google Play'),{href:'https://play.google.com/store/search?c=apps&q='+encodeURIComponent(q),target:'_blank',rel:'noopener'}));rows.append(g)}
}
function render(){
  const bar=el('div','find'),s=el('input','','',{type:'search',value:q,placeholder:T('Tìm game theo tên, hãng, thể loại…','Search by name, publisher, genre…'),ariaLabel:T('Tìm game','Search games')});
  s.oninput=()=>{q=s.value;list()};
  bar.append(el('button','burger','☰',{type:'button',ariaLabel:T('Thể loại','Genres'),ariaExpanded:menu,onclick:()=>{menu=!menu;render()}}),s,el('span','','🔍'));
  side=el('div','side');side.hidden=!menu;
  for(const c of ['',...new Set(apps.map(a=>a.cat))])side.append(el('button',c==cat?'btn':'',c?C(c):T('Tất cả','All'),{type:'button',onclick:()=>{cat=c;menu=false;render()}}));
  rows=el('ol','rows');
  const wrap=el('div','play');wrap.append(side,rows);
  box.replaceChildren(el('h2','',T('Top game trên Google Play','Top games on Google Play')),bar,wrap,el('p','note',T('Miễn phí, Việt Nam. Cập nhật ','Free, Vietnam. Updated ')+date+'.'));
  list();
}
new MutationObserver(render).observe(root,{attributeFilter:['lang']});
render();
const pull=()=>fetch('data/chplay.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(d?.apps?.length&&d.date!=date){apps=d.apps;date=d.date;render()}}).catch(()=>{});
if(location.protocol.startsWith('http')){pull();setInterval(pull,600000)}
})();
