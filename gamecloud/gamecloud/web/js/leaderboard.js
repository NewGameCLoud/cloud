(()=>{
// Điền địa chỉ Worker (https://.../api/leaderboard). Web không cần khóa Supabase nào
const API='';
const $=s=>document.querySelector(s),get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
document.documentElement.dataset.theme=get('gc_theme','dark');
let lang=get('gc_lang','vi'),data=null,failed=false;
const T=(vi,en)=>lang=='en'?en:vi;
const row=(cells,tag='td')=>{const tr=document.createElement('tr');for(const c of cells){const x=Object.assign(document.createElement(tag),{textContent:c});x.style.cssText='padding:10px;border-bottom:1px solid var(--line)';tr.append(x)}return tr};
function render(){
  document.documentElement.lang=lang;
  $('#title').textContent=T('Bảng xếp hạng','Leaderboard');$('#home').textContent=T('Trang chủ','Home');$('#lang').textContent=T('English','Tiếng Việt');
  $('#head').replaceChildren(...row([T('Hạng','Rank'),T('Người chơi','Player'),T('Điểm','Score'),T('Ngày','Date')],'th').children);
  const items=data?.items||[];
  $('#rows').replaceChildren(...items.map(x=>row([x.rank,x.username,x.score,new Date(x.created_at).toLocaleDateString(lang=='en'?'en-GB':'vi-VN')])));
  $('#state').textContent=failed?T('Không tải được bảng xếp hạng.','Could not load the leaderboard.'):!API||data?.configured===false?T('Bảng xếp hạng đang được cài đặt.','The leaderboard is being set up.'):!data?T('Đang tải…','Loading…'):items.length?'':T('Chưa có điểm nào.','No scores yet.');
}
$('#lang').onclick=()=>{lang=T('en','vi');try{localStorage.setItem('gc_lang',JSON.stringify(lang))}catch(e){}render()};
render();
if(API)fetch(API).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{data=d;render()}).catch(()=>{failed=true;render()});
})();
