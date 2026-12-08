(function(){
const $=id=>document.getElementById(id);
const FR={potret:{src:'frames/frame-potret.png',win:[150,231,873,1354]},landskap:{src:'frames/frame-landskap.png',win:[183,258,1489,786]}};
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let cur,frameImg,stream,facing='user',still=null,raf,resultBlob,mode='live';
const cv=$('cv'),ctx=cv.getContext('2d'),video=document.createElement('video');
video.playsInline=true;video.muted=true;
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id))}
/* ---------- lukis gambar ke tetingkap bingkai (digunakan untuk pratonton DAN simpan) ---------- */
function drawPhoto(c,src,sw,sh,win,z,mirror){
  const [l,t,r,b]=win,ww=r-l+1,wh=b-t+1;
  const cover=Math.max(ww/sw,wh/sh),contain=Math.min(ww/sw,wh/sh);
  const sc=z<=1?contain+(cover-contain)*z:cover*z, dw=sw*sc, dh=sh*sc;
  c.save();c.beginPath();c.rect(l,t,ww,wh);c.clip();
  if(sc<cover-0.0005){ // salinan kabur mengisi tepi kosong
    const k=document.createElement('canvas');k.width=24;k.height=Math.max(2,Math.round(24*sh/sw));
    k.getContext('2d').drawImage(src,0,0,k.width,k.height);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    const bw=sw*cover,bh=sh*cover;drawM(c,k,l+(ww-bw)/2,t+(wh-bh)/2,bw,bh,mirror,l,ww);
  }
  drawM(c,src,l+(ww-dw)/2,t+(wh-dh)/2,dw,dh,mirror,l,ww);c.restore();
}
function drawM(c,im,x,y,w,h,mirror,l,ww){
  if(!mirror){c.drawImage(im,x,y,w,h);return}
  c.save();c.translate(2*l+ww,0);c.scale(-1,1);c.drawImage(im,x,y,w,h);c.restore();
}
function compose(c,src,sw,sh,mirror){
  c.fillStyle='#000';c.fillRect(0,0,frameImg.width,frameImg.height);
  drawPhoto(c,src,sw,sh,FR[cur].win,+$('zoom').value,mirror);
  c.drawImage(frameImg,0,0);
}
function loop(){
  if(mode!=='live'&&mode!=='gal')return;
  const s=mode==='live'?video:still,sw=mode==='live'?video.videoWidth:still.width,sh=mode==='live'?video.videoHeight:still.height;
  if(sw)compose(ctx,s,sw,sh,mode==='live'&&facing==='user');
  raf=requestAnimationFrame(loop);
}
/* ---------- kamera ---------- */
async function startCam(){
  stopCam();
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:facing,width:{ideal:1920},height:{ideal:1440}}});
    video.srcObject=stream;await video.play();mode='live';cancelAnimationFrame(raf);loop();
  }catch(e){alert('Kamera tidak dapat dibuka. Sila benarkan akses kamera, atau guna butang Galeri.')}
}
function stopCam(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null}
function open(o){
  cur=o;frameImg=new Image();frameImg.onload=()=>{cv.width=frameImg.width;cv.height=frameImg.height;show('cam');still=null;startCam()};frameImg.src=FR[o].src;
}
document.querySelectorAll('.card').forEach(b=>b.onclick=()=>open(b.dataset.o));
$('back1').onclick=()=>{stopCam();mode='x';show('home')};
$('flip').onclick=()=>{facing=facing==='user'?'environment':'user';still=null;startCam()};
$('gal').onclick=()=>$('file').click();
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();
  im.onload=()=>{still=im;mode='gal';stopCam();cancelAnimationFrame(raf);loop()};im.src=URL.createObjectURL(f);e.target.value=''};
/* ---------- ambil gambar ---------- */
$('shot').onclick=()=>{
  const fl=$('flash');fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');
  const out=document.createElement('canvas');out.width=cv.width;out.height=cv.height;
  const live=mode==='live',s=live?video:still;
  compose(out.getContext('2d'),s,live?video.videoWidth:still.width,live?video.videoHeight:still.height,live&&facing==='user');
  out.toBlob(b=>{resultBlob=b;$('out').src=URL.createObjectURL(b);cancelAnimationFrame(raf);mode='res';show('res');finish(b)},'image/jpeg',0.92);
};
$('retake').onclick=()=>{show('cam');mode=still?'gal':'live';if(!still&&!stream)startCam();else loop()};
function fname(){const d=new Date(),p=n=>String(n).padStart(2,'0');
  return `Raikan Cinta_${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}.jpg`}
let name;
function finish(b){name=fname();saveLocalQueue(name,b).then(flushQueue)}
/* ---------- muat turun / simpan ke Foto ---------- */
$('dl').textContent=IOS?'Simpan ke Foto':'Muat Turun';$('iostip2').hidden=!IOS;
$('dl').onclick=async()=>{
  const file=new File([resultBlob],name,{type:'image/jpeg'});
  if(IOS&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(resultBlob);a.download=name;a.click();
};
/* ---------- muat naik automatik + baris gilir luar talian (IndexedDB) ---------- */
function db(){return new Promise((res,rej)=>{const r=indexedDB.open('rc',1);r.onupgradeneeded=()=>r.result.createObjectStore('q',{keyPath:'name'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function tx(m,fn){const d=await db();return new Promise((res,rej)=>{const t=d.transaction('q',m),s=t.objectStore('q'),q=fn(s);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})}
const saveLocalQueue=(n,b)=>tx('readwrite',s=>s.put({name:n,blob:b}));
const b64=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)});
function setStatus(t){$('status').textContent=t;updateQ()}
async function updateQ(){try{const n=(await tx('readonly',s=>s.count()))||0;$('qstat').textContent=n?`${n} gambar menunggu untuk dimuat naik`:''}catch(e){}}
let busy=false;
async function flushQueue(){
  if(busy)return;const url=(window.CONFIG||{}).UPLOAD_URL;if(!url){setStatus('Menunggu (pautan muat naik belum ditetapkan)');return}
  busy=true;setStatus('Sedang simpan…');
  try{
    const all=await tx('readonly',s=>s.getAll());
    for(const it of all){
      const r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({name:it.name,data:await b64(it.blob)})});
      const j=await r.json();if(!j.ok)throw new Error(j.error);
      await tx('readwrite',s=>s.delete(it.name));
    }
    setStatus('Disimpan ✓');
  }catch(e){setStatus('Menunggu internet — gambar disimpan dalam peranti dan akan dimuat naik kemudian')}
  busy=false;
}
window.addEventListener('online',flushQueue);setInterval(()=>navigator.onLine&&flushQueue(),30000);
/* ---------- PWA ---------- */
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
let dp;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('install').hidden=false});
$('install').onclick=async()=>{if(dp){dp.prompt();await dp.userChoice;dp=null;$('install').hidden=true}};
if(IOS&&!navigator.standalone)$('iostip').hidden=false;
updateQ();if(navigator.onLine)flushQueue();
window.__test={open,shot:()=>$('shot').click()};
})();
