(()=>{
const box=document.getElementById('games'),root=document.documentElement;
const T=(vi,en)=>root.lang=='en'?en:vi;
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const el=(tag,cls,text,props)=>Object.assign(document.createElement(tag),{className:cls||'',textContent:text??''},props);
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const webUrl=s=>{try{const u=new URL(s.trim());return /^https?:$/.test(u.protocol)?u:null}catch(e){return null}};
const seed=(game,pf,star,vi,en,hvi,hen)=>({id:game,game,pf,star,title:[vi,en],how:[hvi,hen]});
const SEED=[
seed('League of Legends','PC','Faker (T1)','Nhập môn Liên Minh: phá Nhà Chính','League basics: break the Nexus',['Chọn một vị trí: đường trên, rừng, giữa, xạ thủ hoặc hỗ trợ.','Hạ lính để lấy vàng và mua trang bị.','Cùng đội phá trụ rồi phá Nhà Chính đối phương.'],['Pick a role: top, jungle, mid, ADC or support.','Last-hit minions for gold and buy items.','Take towers as a team, then the enemy Nexus.']),
seed('Counter-Strike 2','PC (Steam)','donk (Team Spirit)','CS2 cho người mới: ngắm và giữ tiền','CS2 for beginners: aim and economy',['Đặt tâm ngắm ngang đầu khi di chuyển.','Dừng lại rồi mới bắn để đạn chính xác.','Cùng đội quyết định mua súng hay giữ tiền.'],['Keep the crosshair at head height.','Stop before shooting.','Agree with your team when to buy or save.']),
seed('Valorant','PC, console','TenZ','Valorant: chọn nhân vật và đặt Spike','Valorant: agents and the Spike',['Chọn nhân vật theo vai trò đội đang thiếu.','Phe công đặt Spike, phe thủ ngăn hoặc gỡ.','Dùng kỹ năng để che tầm nhìn trước khi tiến vào.'],['Pick the role your team lacks.','Attackers plant the Spike; defenders stop or defuse it.','Use abilities to block sight before entering.']),
seed('Fortnite','PC, console, mobile','Ninja','Fortnite: sống sót đến cuối','Fortnite: be the last one standing',['Nhảy xuống nơi vắng để gom đồ trước.','Luôn chạy vào vòng an toàn.','Xây tường hoặc tận dụng vật che khi bị bắn.'],['Land somewhere quiet and loot first.','Stay inside the safe zone.','Build or use cover when shot at.']),
seed('Minecraft','PC, console, mobile','PewDiePie','Minecraft: đêm đầu tiên','Minecraft: your first night',['Đốn gỗ và làm bàn chế tạo.','Làm công cụ, tìm than để làm đuốc.','Dựng chỗ trú trước khi trời tối.'],['Chop wood and make a crafting table.','Craft tools and find coal for torches.','Build a shelter before dark.']),
seed('GTA V','PC, console','Độ Mixi','GTA V: cốt truyện và nhập vai','GTA V: story and roleplay',['Chơi cốt truyện để quen điều khiển.','Vào GTA Online để làm nhiệm vụ cùng bạn bè.','Muốn nhập vai thì đọc kỹ luật của máy chủ trước.'],['Play the story to learn the controls.','Join GTA Online for missions with friends.','For roleplay, read the server rules first.'])];
let mine=get('gc_articles',[]),fans=get('gc_fans',{}),likes=get('gc_likes',{}),q='',tag='';
const old=get('gc_links',[]).map(x=>({id:String(x.id),game:x.game,pf:x.pf,title:x.title,how:'',urls:x.urls}));
const tx=v=>Array.isArray(v)?T(...v):v;
const all=()=>[...mine,...old.filter(o=>!get('gc_gone',[]).includes(o.id)),...SEED];
const dlg=el('dialog','reader');document.body.append(dlg);
const button=(text,fn,cls)=>el('button',cls,text,{type:'button',onclick:fn});
const link=(text,href)=>el('a','',text,{href,target:'_blank',rel:'noopener'});
const hue=s=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))%360,0);
const cover=p=>{const c=el('span','cover');c.style.setProperty('--h',hue(p.game));c.append(el('b','',p.game));gcArt(c,p.game,p.img);return c};

function read(p){
  const how=[].concat(tx(p.how)||[]).flatMap(s=>s.split('\n')).filter(Boolean),ol=el('ol');
  ol.append(...how.map(s=>el('li','',s)));
  const names=[p.star,...(fans[p.game]||[])].filter(Boolean),f=el('form');
  f.append(el('input','','',{name:'n',required:true,maxLength:30,placeholder:T('Tên bạn','Your name'),ariaLabel:T('Tên bạn','Your name')}),el('button','',T('Mình cũng chơi','I play too')));
  f.onsubmit=e=>{e.preventDefault();const n=f.n.value.trim();if(!n)return;fans[p.game]=[...(fans[p.game]||[]),n].slice(-20);set('gc_fans',fans);read(p)};
  const links=el('p','links');
  for(const s of p.urls||[]){const u=webUrl(s);if(u)links.append(link(u.hostname.replace(/^www\./,''),u.href))}
  const query=encodeURIComponent(T('cách chơi ','how to play ')+p.game);
  links.append(link(T('Video trên YouTube','YouTube videos'),'https://www.youtube.com/results?search_query='+query),link(T('Tìm trên Google','Search Google'),'https://www.google.com/search?q='+query));
  dlg.replaceChildren(button('✕',()=>dlg.close(),'x'),cover(p),el('h3','',tx(p.title)),el('small','',p.pf),el('h4','',T('Chơi như thế nào','How to play')),ol,el('h4','',T('Ai chơi','Who plays')),el('p','',names.join(', ')||T('Chưa có ai','Nobody yet')),f,links);
  if(!dlg.open)dlg.showModal();
}
function write(){
  const f=el('form','write');
  const inp=(tag,name,label,need)=>el(tag,'','',{name,placeholder:label,ariaLabel:label,required:need});
  const pf=el('select','','',{name:'pf',ariaLabel:T('Nền tảng','Platform')});
  pf.append(...['PC (Steam)','PC (Epic)','PlayStation','Xbox','Switch','Mobile','Web'].map(x=>el('option','',x)));
  f.append(el('h3','',T('Viết bài hướng dẫn','Write a guide')),inp('input','game',T('Tên game','Game name'),true),inp('input','title',T('Tiêu đề bài viết','Title'),true),pf,
    inp('textarea','how',T('Chơi như thế nào? Mỗi dòng một bước','How to play? One step per line'),true),inp('textarea','urls',T('Link website, mỗi dòng 1 link (không bắt buộc)','Links, one per line (optional)')),el('label','',T('Ảnh bìa (không bắt buộc)','Cover image (optional)')),el('input','','',{type:'file',name:'pic',accept:'image/*'}),el('button','btn',T('Đăng bài','Publish')));
  f.onsubmit=async e=>{e.preventDefault();let img='';const file=f.pic.files[0];
    if(file)try{const b=await createImageBitmap(file),k=Math.min(1,640/b.width),cv=el('canvas','','',{width:b.width*k,height:b.height*k});cv.getContext('2d').drawImage(b,0,0,cv.width,cv.height);img=cv.toDataURL('image/jpeg',.75)}catch(err){}
    const p={img,id:'m'+Date.now(),game:f.game.value.trim(),title:f.title.value.trim(),pf:pf.value,how:f.how.value.trim(),urls:f.urls.value.split(/\s+/).map(webUrl).filter(Boolean).map(u=>u.href)};
    if(!p.game||!p.title||!p.how)return;mine=[p,...mine].slice(0,50);set('gc_articles',mine);q=tag='';dlg.close();render()};
  dlg.replaceChildren(button('✕',()=>dlg.close(),'x'),f);dlg.showModal();
}
let grid,count,web;
function list(){
  const words=plain(q).split(/\s+/);
  const found=all().filter(p=>(!tag||p.game==tag)&&words.every(w=>plain([p.game,tx(p.title),p.pf,p.star,...[].concat(tx(p.how))].join(' ')).includes(w)));
  grid.replaceChildren(...found.map(p=>{
    const a=el('article','post'),open=button('',()=>read(p),'open');
    open.append(cover(p),el('strong','',tx(p.title)),el('small','',p.pf));
    const like=button((likes[p.id]?'♥ ':'♡ ')+T('Thích','Like'),()=>{likes[p.id]=!likes[p.id];set('gc_likes',likes);list()});
    a.append(open,like);
    if(!SEED.includes(p))a.append(button(T('Xóa','Delete'),()=>{if(p.id[0]=='m'){mine=mine.filter(x=>x!=p);set('gc_articles',mine)}else set('gc_gone',[...get('gc_gone',[]),p.id]);list()}));
    return a}));
  count.textContent=found.length?T(`${found.length} bài viết`,`${found.length} guides`):T('Chưa có bài nào khớp. Bạn tìm trên web hoặc viết bài đầu tiên nhé.','No match. Search the web or write the first guide.');
  web.href='https://www.google.com/search?q='+encodeURIComponent(T('cách chơi ','how to play ')+(q||tag||'game'));
}
function render(){
  const bar=el('div','find'),s=el('input','','',{type:'search',value:q,placeholder:T('Tìm game, cách chơi, người chơi…','Search games, guides, players…'),ariaLabel:T('Tìm kiếm','Search')});
  s.oninput=()=>{q=s.value;list()};
  bar.append(el('span','','🔍'),s,button(T('＋ Viết bài','＋ Write'),write,'btn'));
  const chips=el('div','chips');
  for(const g of ['',...new Set(all().map(p=>p.game))])chips.append(button(g||T('Tất cả','All'),()=>{tag=g;render()},g==tag?'btn':''));
  count=el('p','note');web=link(T('Tìm thêm trên web','Search the web'),'#');web.className='note';grid=el('div','feed');
  box.replaceChildren(bar,chips,count,grid,web,el('p','note',T('Bản thử: bài bạn đăng chỉ lưu trên trình duyệt này.','Demo: your posts are saved only in this browser.')));
  list();
}
new MutationObserver(render).observe(root,{attributeFilter:['lang']});
render();
})();
