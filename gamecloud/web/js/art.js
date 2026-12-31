// Hình cho thẻ game: tranh vẽ riêng theo thể loại, phủ ảnh cửa hàng Steam hoặc ảnh người dùng nếu có
(()=>{
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const stars=many(26,i=>`<circle cx="${i*73%320}" cy="${i*41%120}" r="${1+i%2}" fill="#fff" opacity="${.3+i%5/10}"/>`);
const hill='<path d="M0 160L60 118L110 148L180 96L250 144L320 110V200H0Z" fill="#000" opacity=".45"/>';
const SCENE={
 aim:hill+'<g fill="none" stroke="#fff" stroke-width="5"><circle cx="220" cy="76" r="38"/><path d="M220 22v34M220 96v34M166 76h34M240 76h34"/></g><circle cx="220" cy="76" r="6" fill="#ff4f9a"/>',
 moba:hill+'<g fill="#fff" opacity=".9"><path d="M200 140V70l-8-8V44h12v10h10V44h14v10h10V44h12v18l-8 8v70z"/></g><path d="M221 8l14 18-14 18-14-18z" fill="#19f57c"/><path d="M40 190Q130 120 205 140" stroke="#fff" stroke-width="6" stroke-dasharray="12 10" fill="none" opacity=".6"/>',
 block:many(24,i=>{const x=i%8*40,y=120+Math.floor(i/8)*30-(i%3==0&&i<8?30:0);return `<rect x="${x}" y="${y}" width="40" height="30" fill="${i<8?'#3fbf4f':'#8a5a32'}" stroke="#000" stroke-opacity=".35"/>`})+'<rect x="230" y="28" width="44" height="44" fill="#ffd84a"/>',
 drop:hill+'<path d="M160 70q60-62 120 0q-15-9-30 0q-15-9-30 0q-15-9-30 0q-15-9-30 0z" fill="#ff4f9a"/><path d="M162 70l56 52M278 70l-56 52M220 62v56" stroke="#fff" stroke-width="2"/><circle cx="220" cy="124" r="9" fill="#fff"/><path d="M220 132v24m-12-16h24m-22 30l10-14 10 14" stroke="#fff" stroke-width="5" fill="none"/>',
 car:'<path d="M120 200L190 100h24l90 100z" fill="#000" opacity=".55"/><path d="M202 112v14m0 18v20m0 18v18" stroke="#fff" stroke-width="5"/><circle cx="90" cy="96" r="40" fill="#ffb13d"/><path d="M160 168l12-28h52l20 28h22v18H148v-18z" fill="#ff4f9a"/><circle cx="174" cy="188" r="11" fill="#111"/><circle cx="238" cy="188" r="11" fill="#111"/>',
 sword:hill+'<g stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M180 30l80 100M260 30l-80 100"/><path d="M236 124l32-24M204 124l-32-24" stroke="#ffd84a"/></g>',
 ball:'<path d="M0 140h320v60H0z" fill="#1f8a45"/><path d="M160 140v60M0 170h320" stroke="#fff" opacity=".5" stroke-width="3"/><circle cx="220" cy="90" r="46" fill="#fff"/><path d="M220 72l18 13-7 21h-22l-7-21z" fill="#111"/><path d="M220 72V46M238 85l24-9M231 106l15 22M209 106l-15 22M202 85l-24-9" stroke="#111" stroke-width="4"/>',
 puzzle:many(14,i=>`<rect x="${[150,184,218,252,286,184,218,252,218,150,286,150,252,184][i]}" y="${[150,150,150,150,150,116,116,116,82,116,116,82,40,40][i]}" width="30" height="30" rx="5" fill="${['#ff4f9a','#19f57c','#ffd84a','#4fc3ff'][i%4]}"/>`)
};
const KIND=[[/counter|valorant|apex|delta|free fire|war thunder|warhammer|shoot|strike/i,'aim'],[/league|dota|liên quân|mobile legends|tốc chiến|chiến thú/i,'moba'],[/minecraft|roblox|block world|craft/i,'block'],[/fortnite|pubg|duck/i,'drop'],[/gta|drag|bike|paper|escape/i,'car'],[/fc |football|soccer/i,'ball'],[/blast|cube|chess|puzzle|tiles|keycap/i,'puzzle']];
const STEAM={'Counter-Strike 2':730,'Dota 2':570,'PUBG: Battlegrounds':578080,'Apex Legends':1172470,'War Thunder':236390,'GTA V':271590,'Path of Exile 2':2694490,'Slay the Spire 2':2868840};
// Ảnh thật cho game không có trên Steam: lấy ảnh đại diện bài Wikipedia
const WIKI={'Free Fire':'Free Fire (video game)','Free Fire VN':'Free Fire (video game)','Liên Quân Mobile':'Arena of Valor','Delta Force':'Delta Force (2025 video game)','FC Mobile':'EA Sports FC Mobile','Tốc Chiến':'League of Legends: Wild Rift','Warhammer 40,000: Dawn of War IV':'Warhammer 40,000: Dawn of War IV','Roblox VN':'Roblox'};
const cache={};
const wiki=name=>cache[name]??=fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=640&pilicense=any&titles='+encodeURIComponent(WIKI[name]||name))
  .then(r=>r.json()).then(d=>Object.values(d.query.pages)[0].thumbnail?.source||'').catch(()=>'');
// Game mobile: ảnh chính thức từ App Store (dùng JSONP nên mở file trên máy vẫn chạy)
const MOBILE={'Free Fire':'Free Fire','Free Fire VN':'Free Fire','Liên Quân Mobile':'Liên Quân Mobile','Roblox':'Roblox','Roblox VN':'Roblox','Block Blast!':'Block Blast','Delta Force':'Delta Force','FC Mobile':'EA SPORTS FC Mobile','PUBG Mobile':'PUBG Mobile','Tốc Chiến':'Tốc Chiến'};
let seq=0;const apps={};
const store=term=>apps[term]??=new Promise(done=>{const cb='gcIt'+seq++,s=document.createElement('script');const end=u=>{delete window[cb];s.remove();done(u)};
  window[cb]=d=>end(d.results?.[0]?.artworkUrl512||'');s.onerror=()=>end('');s.src=`https://itunes.apple.com/search?country=vn&entity=software&limit=1&callback=${cb}&term=${encodeURIComponent(term)}`;document.head.append(s)});
const saved=()=>{try{return JSON.parse(localStorage.getItem('gc_img'))||{}}catch(e){return {}}};
window.gcSaved=saved;window.gcStore=store;
window.gcSteam=STEAM;
window.gcArt=(box,name,own)=>{
  const k=(KIND.find(r=>r[0].test(name))||[0,'sword'])[1];
  box.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${stars}${SCENE[k]}</svg>`);
  const put=urls=>{if(!urls.length)return false;const img=Object.assign(new Image(),{alt:'',referrerPolicy:'no-referrer'});
    img.onerror=()=>{img.remove();put(urls.slice(1))};img.src=urls[0];box.querySelector('svg').after(img);return true};
  const id=STEAM[name];
  own=saved()[name]||own;
  if(own)put([own]);
  else if(id)put([`https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/header.jpg`,`https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`,`https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/capsule_616x353.jpg`]);
  else (MOBILE[name]?store(MOBILE[name]):Promise.resolve('')).then(u=>u||wiki(name)).then(u=>u&&put([u]));
};
})();
