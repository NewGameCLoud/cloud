// Tự thêm hoặc đổi ảnh cho bất kỳ game nào
(()=>{
const root=document.documentElement,bar=document.createElement('div');bar.className='pics';
document.getElementById('hot').append(bar);
const T=(vi,en)=>root.lang=='en'?en:vi;
function render(){
  const sel=document.createElement('select'),label=document.createElement('label'),file=document.createElement('input'),note=document.createElement('small');
  const names=new Set([...document.querySelectorAll('.cover b,.info b')].map(e=>e.textContent));
  sel.append(...[...names].sort().map(n=>new Option(n)));sel.ariaLabel=T('Chọn game','Choose a game');
  Object.assign(file,{type:'file',accept:'image/*'});label.append(T('🖼 Đổi ảnh game này','🖼 Change this game’s image'),file);
  file.onchange=async()=>{const f=file.files[0];if(!f)return;
    try{const b=await createImageBitmap(f),k=Math.min(1,480/b.width),cv=document.createElement('canvas');cv.width=b.width*k;cv.height=b.height*k;cv.getContext('2d').drawImage(b,0,0,cv.width,cv.height);
      localStorage.setItem('gc_img',JSON.stringify({...gcSaved(),[sel.value]:cv.toDataURL('image/jpeg',.75)}));root.lang=root.lang}
    catch(e){note.textContent=T('Không lưu được ảnh này.','Could not save this image.')}};
  bar.replaceChildren(sel,label,note);
}
new MutationObserver(render).observe(root,{attributeFilter:['lang']});
render();
})();
