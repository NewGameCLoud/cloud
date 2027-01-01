(()=>{
// Điền địa chỉ Worker (.../api/hot) để danh sách tự cập nhật. Để trống: dùng danh sách chọn tay
const HOT_API='';
const PICK={month:'12/2026',
 pc:['Counter-Strike 2','Path of Exile 2','Dota 2','PUBG: Battlegrounds','Apex Legends','Slay the Spire 2','War Thunder','Warhammer 40,000: Dawn of War IV'],
 mobile:['Free Fire','Liên Quân Mobile','Roblox','Block Blast!','Delta Force','FC Mobile','PUBG Mobile','Tốc Chiến']};
const box=document.getElementById('hotbox'),root=document.documentElement;
const T=(vi,en)=>root.lang=='en'?en:vi;
const el=(tag,cls,text,props)=>Object.assign(document.createElement(tag),{className:cls||'',textContent:text??''},props);
let tab='all',live=null;
const hue=s=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))%360,0);
const video=n=>'https://www.youtube.com/results?search_query='+encodeURIComponent(T('cách chơi ','how to play ')+n);
function art(g){
  const x=typeof g=='string'?{name:g}:g,c=el('span','cover'),mine=gcSaved()[x.name];
  c.style.setProperty('--h',hue(x.name));
  if(!mine&&/^https:\/\//.test(x.img||''))c.style.background=`url("${encodeURI(x.img)}") center/cover`;else gcArt(c,x.name);
  return {x,c,url:/^https:\/\//.test(x.url||'')?x.url:video(x.name)};
}
function card(g,kind){
  const {x,c,url}=art(g),a=el('a','app','',{href:url,target:'_blank',rel:'noopener'}),info=el('span','info');
  Object.assign(a.dataset,{game:x.name,kind,url});
  info.append(el('b','',x.name),el('small','',kind=='pc'?'PC':'Mobile'));
  a.append(c,info,el('span','go','▶'));return a;
}
let spot=0,paused=false,stage,pool=[],kinds=[];
function show(){
  if(!stage||!pool.length)return;
  const i=spot%pool.length,{x,c,url}=art(pool[i]),text=el('div','info');
  text.append(el('small','',T('Đang nổi bật · ','Spotlight · ')+kinds[i]),el('h3','',x.name),el('a','btn',T('Xem cách chơi','How to play'),{href:url,target:'_blank',rel:'noopener'}));
  const dots=el('div','dots');pool.forEach((p,n)=>dots.append(el('button',n==i?'on':'','',{type:'button',ariaLabel:typeof p=='string'?p:p.name,onclick:()=>{spot=n;show()}})));
  text.append(dots);stage.replaceChildren(c,text);
  const more=text.querySelector('a.btn');more.textContent=T('Xem chi tiết','View details');Object.assign(more.dataset,{game:x.name,kind:kinds[i].toLowerCase(),url});
}
setInterval(()=>{if(!paused&&!matchMedia('(prefers-reduced-motion:reduce)').matches){spot++;show()}},5000);
function render(){
  const d=live||PICK,now=new Date(),month=d.month||(live?`${now.getMonth()+1}/${now.getFullYear()}`:PICK.month);
  const tabs=el('div','chips');
  for(const [k,label] of [['all',T('Tất cả','All')],['pc','PC'],['mobile','Mobile']])tabs.append(el('button',k==tab?'btn':'',label,{type:'button',onclick:()=>{tab=k;spot=0;render()}}));
  stage=el('div','stage','',{onmouseenter:()=>paused=true,onmouseleave:()=>paused=false});
  pool=[];kinds=[];
  for(const k of ['pc','mobile'])if(tab=='all'||tab==k)d[k].slice(0,4).forEach(g=>{pool.push(g);kinds.push(k=='pc'?'PC':'Mobile')});
  const out=[el('h2','',T('Game hot tháng ','Hot games of ')+month),tabs,stage];
  for(const [k,label] of [['pc',T('Game PC trên Steam','PC games on Steam')],['mobile',T('Game mobile','Mobile games')]]){
    if(tab!='all'&&tab!=k)continue;
    const shelf=el('div','shelf '+k);shelf.append(...d[k].slice(0,8).map(g=>card(g,k)));out.push(el('h3','',label),shelf);
  }
  out.push(el('p','note',live?T('Dữ liệu lấy từ bảng xếp hạng của Steam và Google Play.','Data from Steam and Google Play charts.'):T('Danh sách chọn tay, không phải bảng xếp hạng.','Hand-picked list, not a ranking.')));
  box.replaceChildren(...out);show();
}
new MutationObserver(render).observe(root,{attributeFilter:['lang']});
render();
const pull=()=>fetch(HOT_API||'data/hot.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(d?.pc?.length&&d?.mobile?.length){live=d;render()}}).catch(()=>{});
if(HOT_API||location.protocol.startsWith('http')){pull();setInterval(pull,600000)}
})();
