(()=>{
const $=s=>document.querySelector(s);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

// Giao diện tối (đen + xanh lá) / sáng (hồng + xanh lá)
const root=document.documentElement;
root.dataset.theme=load('gc_theme','dark');
$('#theme').onclick=()=>{const t=root.dataset.theme=='dark'?'light':'dark';root.dataset.theme=t;save('gc_theme',t)};

// Đám mây pixel: ghép từ 3 hình tròn và 1 đáy phẳng
const inCloud=(x,y)=>[[70,115,45],[130,80,60],[190,110,48]].some(c=>Math.hypot(x-c[0],y-c[1])<c[2])||(x>70&&x<190&&y>100&&y<160);
const pad=(x,y)=>(Math.abs(x-90)<8&&Math.abs(y-115)<24)||(Math.abs(y-115)<8&&Math.abs(x-90)<24)||Math.hypot(x-165,y-105)<10||Math.hypot(x-188,y-128)<10;
let px='';
for(let x=5;x<260;x+=10)for(let y=5;y<180;y+=10)if(inCloud(x,y))
  px+=`<rect x="${x-4}" y="${y-4}" width="8" height="8" rx="1" class="${pad(x,y)?'k':(x*3+y)%70==0?'p':''}" style="animation-delay:-${(x+y)%300/100}s"/>`;
$('#cloud').innerHTML=px;


// Trợ lý bản thử: trả lời theo luật, không tự bịa giá, slot, chính sách hay link
// Điền địa chỉ Worker (.../api/chat) để dùng AI thật. Để trống: trả lời theo luật
const CHAT_API='';
let lang=load('gc_lang','vi');
const T=(vi,en)=>lang=='vi'?vi:en;
const RULES=[
 [/crack|lau\b|torrent|be khoa|pirat/,'GameCloud không hỗ trợ game lậu/crack. Bạn xem Epic, Steam Free, itch.io hoặc GOG nhé.','GameCloud does not support cracked games. Try Epic, Steam Free, itch.io or GOG.'],
 [/vps|gpu|may ao|cloud ?game|server/,'GameCloud không cho thuê VPS hay máy ảo GPU. Bên mình là thuê game bản quyền, slot chơi, stream/chơi ké và cộng đồng.','GameCloud does not rent VPS or GPU machines. We offer licensed game rental, play slots, stream sharing and a community.'],
 [/stream|choi ke|\bke\b|co-?play/,'Mình ghi nhận nhu cầu chơi ké (game bạn đã sở hữu). Phần này đang hoàn thiện, bạn liên hệ admin kèm tên game, nền tảng và thời gian.','Noted your co-play request (for games you own). This is still being set up, so please contact the admin with the game, platform and time.'],
 [/mien phi|free/,'Nguồn hợp pháp: Epic Games Store, Steam Free to Play, itch.io, GOG.','Legal sources: Epic Games Store, Steam Free to Play, itch.io, GOG.'],
 [/gia|goi|thue|slot|chinh sach|link|price|rent|policy/,'Giá, slot và chính sách đang cập nhật. Bạn xem trang chủ hoặc liên hệ admin nhé.','Prices, slots and policies are being updated. Please check the homepage or contact the admin.'],
 [/chao|hello|\bhi\b/,'Chào bạn! Bạn cần thuê game, hỏi slot, chơi ké hay tìm game miễn phí?','Hi! Are you after a rental, a slot, co-play or free games?']
];
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const say=(t,me)=>{const p=Object.assign(document.createElement('p'),{textContent:t,className:me?'me':''});$('#log').append(p);p.scrollIntoView({block:'nearest'})};
const open=()=>{$('#chat').hidden=false;$('#fab').hidden=true;if(!$('#log').childElementCount)say(T('Chào bạn, mình là trợ lý GameCloud. Bạn muốn chơi game gì?','Hi, I am the GameCloud assistant. What would you like to play?'))};
const local=q=>{const r=RULES.find(r=>r[0].test(plain(q)));return r?T(r[1],r[2]):T('Mình chưa có thông tin chính xác. Bạn liên hệ admin giúp mình nha.','I do not have accurate information on that. Please contact the admin.')};
const chatReady=/^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1))/.test(CHAT_API);
const ask=async q=>{open();say(q,true);if(!chatReady)return say(local(q));
 try{const r=await fetch(CHAT_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,lang}),signal:AbortSignal.timeout(40000)});const d=await r.json();if(!r.ok||d.fallback||!d.reply)throw 0;say(d.reply)}catch(e){say(local(q))}};
$('#fab').onclick=open;
$('#close').onclick=()=>{$('#chat').hidden=true;$('#fab').hidden=false};
$('#ask').onsubmit=e=>{e.preventDefault();const q=e.target.q.value.trim();if(q)ask(q);e.target.reset()};
document.querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>ask(b.dataset.ask));

// Nhạc tự tổng hợp: trống, bass, hợp âm, giai điệu
const audio=new Audio();let ctx,out,an,noise,timer,step=0,next=0,list=[],cur=0,tr=0,on=false;
const TRACKS=[['Neon Cloud · Synthwave',104,[57,53,48,55]],['Pink Night · Lo-fi',82,[50,55,48,57]],['Green Rush · EDM',126,[52,48,55,50]]];
const hz=m=>440*2**((m-69)/12);
function note(f,t,len,v,type='sawtooth',cut=2500){const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type=type;o.frequency.value=f;l.frequency.value=cut;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(l).connect(g).connect(out);o.start(t);o.stop(t+len)}
function hit(t,len,v,cut){const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=noise;f.type='highpass';f.frequency.value=cut;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+len)}
function kick(t){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.15);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(out);o.start(t);o.stop(t+.25)}
function schedule(){const[,bpm,roots]=TRACKS[tr],d=15/bpm;while(next<ctx.currentTime+.2){const s=step%16,root=roots[(step>>4)%4],ch=[0,[57,50,52].includes(root)?3:4,7,12],t=next;
 if(s%4==0)kick(t);if(s%8==4)hit(t,.15,.25,1500);if(s%2==0)hit(t,.04,.12,7000);
 if(s%2==0)note(hz(root-24),t,d*1.6,.22,'sawtooth',500);
 if(s==0)ch.slice(0,3).forEach(n=>note(hz(root+n),t,d*15,.06,'sawtooth',1200));
 if(tr!=1||s%2==0)note(hz(root+12+ch[(s*3)%4]),t,d*1.8,.07,'square',3000);
 step++;next+=d}}
function setup(){if(ctx)return;ctx=new AudioContext();out=ctx.createGain();an=ctx.createAnalyser();an.fftSize=64;out.connect(an).connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);noise.getChannelData(0).forEach((_,i,a)=>a[i]=Math.random()*2-1);ctx.createMediaElementSource(audio).connect(out)}
function eq(){const d=new Uint8Array(32);if(on)an.getByteFrequencyData(d);document.querySelectorAll('#eq i').forEach((b,i)=>b.style.height=3+d[i*2+1]/12+'px');if(on)requestAnimationFrame(eq)}
function ui(){$('#play').textContent=on?T('⏸ Tắt nhạc','⏸ Pause'):T('▶ Bật nhạc','▶ Play');$('#song').textContent=list.length?list[cur].name:TRACKS[tr][0];document.body.classList.toggle('music',on)}
function stop(){on=false;clearInterval(timer);audio.pause();ui()}
async function start(){stop();try{setup();out.gain.value=+$('#vol').value;await Promise.race([ctx.resume(),new Promise((_,no)=>setTimeout(no,300))]);
 if(list.length){audio.src=list[cur].url;await audio.play()}else{next=ctx.currentTime+.05;timer=setInterval(schedule,50)}on=true;eq()}catch(e){}ui()}
$('#play').onclick=()=>{save('gc_music',!on);on?stop():start()};
$('#next').onclick=()=>{if(list.length)cur=(cur+1)%list.length;else tr=(tr+1)%TRACKS.length;step=0;start()};
audio.onended=()=>$('#next').click();
$('#vol').oninput=e=>{if(out)out.gain.value=+e.target.value};
$('#files').onchange=e=>{const add=[...e.target.files].map(f=>({name:f.name,url:URL.createObjectURL(f)}));if(!add.length)return;cur=list.length;list.push(...add);save('gc_music',true);start()};
if(load('gc_music',true)){start();const first=e=>{if(e.target.closest&&e.target.closest('#player'))return;removeEventListener('pointerdown',first);removeEventListener('keydown',first);if(!on&&load('gc_music',true))start()};addEventListener('pointerdown',first);addEventListener('keydown',first)}

// Nhân vật trợ lý: mắt nhìn theo chuột, nói khi trả lời, đổi câu chào
addEventListener('pointermove',e=>{const r=$('#bot').getBoundingClientRect(),dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2,d=Math.hypot(dx,dy)||1;$('#bot .eyes').setAttribute('transform',`translate(${dx/d*2} ${dy/d*2})`)});
new MutationObserver(()=>{for(const el of [$('#fab'),$('.ch')]){el.classList.remove('talk');void el.offsetWidth;el.classList.add('talk')}}).observe($('#log'),{childList:true});
const TIPS=[['Hỏi mình nè!','Ask me!'],['Muốn chơi ké không?','Want to co-play?'],['Có game miễn phí đó!','Free games here!']];let tip=0;
const drawTip=()=>$('#bubble').textContent=T(...TIPS[tip%3]);setInterval(()=>{tip++;drawTip()},5000);

// Tạo tin nhắn gửi admin
$('#req').onsubmit=e=>{e.preventDefault();const f=e.target;$('#msg').textContent=T('Chào admin GameCloud, mình cần: ','Hi GameCloud admin, I need: ')+f.k.value+'\nGame: '+f.g.value+T('\nThời gian: ','\nTime: ')+f.w.value;$('#out').hidden=false;$('#copy').textContent=T('Sao chép','Copy')};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#msg').textContent);$('#copy').textContent=T('Đã sao chép','Copied')}catch(e){$('#copy').textContent=T('Hãy bôi đen để sao chép','Select the text to copy')}};


const EN={"Xếp hạng":"Ranking","Dịch vụ": "Services", "Game miễn phí": "Free games", "Gửi yêu cầu": "Request", "Cộng đồng": "Community", "Hỏi đáp": "FAQ", "Đổi giao diện": "Theme", "Chơi game bản quyền, không cần mua đứt": "Play licensed games without buying them", "Thuê game, giữ slot chơi, chia sẻ stream và trò chuyện với người cùng mê game.": "Rent games, hold a play slot, share streams and chat with fellow players.", "Tư vấn gói thuê": "Rental plans", "Tìm chỗ chơi ké": "Find co-play", "Bạn muốn chơi kiểu nào?": "How do you want to play?", "Thuê game bản quyền": "Licensed game rental", "Chọn game, thuê theo gói. Bảng giá đang cập nhật.": "Pick a game and rent by plan. Prices are being updated.", "Hỏi về giá": "Ask about prices", "Slot chơi": "Play slots", "Số slot còn trống đang cập nhật.": "Open slots are being updated.", "Hỏi slot": "Ask about slots", "Stream và chơi ké": "Streaming and co-play", "Dành cho game bạn đã sở hữu. Đang hoàn thiện cách quản lý, admin sẽ hỗ trợ riêng.": "For games you already own. Still being set up; the admin will help you.", "Gửi nhu cầu": "Send request", "Chơi miễn phí, hợp pháp": "Free and legal", "Có chương trình tặng game theo đợt": "Periodic free game giveaways", "Nhiều game online miễn phí": "Many free online games", "Game indie nhỏ, lạ": "Small, unusual indie games", "Lọc giá miễn phí trong cửa hàng": "Filter the store by free", "Đăng": "Post", "Bản thử: bài viết chỉ lưu trên trình duyệt của bạn.": "Demo: posts are saved only in your browser.", "Gửi yêu cầu cho admin": "Send the admin a request", "Thuê game": "Game rental", "Stream / chơi ké": "Streaming / co-play", "Tạo tin nhắn": "Create message", "Sao chép": "Copy", "GameCloud có cho thuê VPS hay máy ảo GPU không?": "Does GameCloud rent VPS or GPU machines?", "Không. GameCloud tập trung vào thuê game bản quyền, slot chơi, stream/chơi ké và cộng đồng.": "No. GameCloud focuses on game rental, play slots, co-play and community.", "Chơi ké áp dụng cho game nào?": "Which games can I co-play?", "Game bạn đã sở hữu. Cách quản lý đang hoàn thiện, bạn liên hệ admin để được hỗ trợ.": "Games you own. Management is still being set up, so contact the admin.", "Có game crack không?": "Are there cracked games?", "Không. GameCloud không chia sẻ hay hướng dẫn tải game lậu.": "No. GameCloud never shares or explains pirated downloads.", "GameCloud: nền tảng game bản quyền, không phải dịch vụ cho thuê VPS hay máy ảo GPU.": "GameCloud: a licensed game platform, not a VPS or GPU rental service.", "＋ Thêm nhạc": "＋ Add music", "Trợ lý GameCloud": "GameCloud assistant", "Gửi": "Send", "Hôm nay bạn chơi gì?": "What are you playing today?", "Tên game và nền tảng": "Game and platform", "Thời gian muốn chơi": "When do you want to play", "Nhập câu hỏi…": "Type a question…"};
const nodes=[],w=document.createTreeWalker(document.body,4);
for(let n;n=w.nextNode();){const k=n.data.trim();if(EN[k]&&!n.parentElement.closest('#posts,#log,script'))nodes.push([n,n.data,k])}
const holders=[...document.querySelectorAll('[placeholder]')].map(e=>[e,e.placeholder]);
function setLang(){nodes.forEach(([n,vi,k])=>n.data=T(vi,vi.replace(k,EN[k])));holders.forEach(([e,vi])=>e.placeholder=T(vi,EN[vi]||vi));document.documentElement.lang=lang;$('#lang').textContent=T('English','Tiếng Việt');$('#out').hidden=true;ui();drawTip()}
$('#lang').onclick=()=>{lang=T('en','vi');save('gc_lang',lang);setLang()};
setLang();
})();
