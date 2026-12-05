// 🎬 فيديو على سطح 3D — شاشة منحنية ومكعب. محلي
(function(){
"use strict";
if(window.vidApi)return;
const $=id=>document.getElementById(id);
const SRC_HD=['models-data/vid-demo.webm','models-data/vid-demo.mp4'];
const SRC_SD=['models-data/vid-demo-360.webm'];
let objs=[],panel=null,ready=false,frames=0,swaps=0,manualPause=false,userURL=null,note='';
const pool={};                 // {hd:{v,tex}, sd:{v,tex}}
const recs=[];                 // سجلات الحفظ
const TMP=new THREE.Vector3();

// نسيج فيديو، بيتحدّث لما يوصل إطار جديد بس (مش كل رندر)
function makeTex(v){
  // نسيج على كانفس بمقاس اللي السطح محتاجه على الشاشة: بيقلل حجم الرفع للكارت في الفيديو 1080
  const cv=document.createElement('canvas');cv.width=2;cv.height=2;
  const ctx=cv.getContext('2d',{alpha:false});
  const t=new THREE.CanvasTexture(cv);
  t.colorSpace=THREE.SRGBColorSpace;
  t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;
  t.generateMipmaps=false;t.wrapS=THREE.ClampToEdgeWrapping;t.wrapT=THREE.ClampToEdgeWrapping;
  t.userData.cv=cv;t.userData.ctx=ctx;t.userData.cap=1080;t.userData.lastW=0;
  t.needsUpdate=true;
  const bump=()=>{
    const vw=v.videoWidth||0,vh=v.videoHeight||0;if(!vw||!vh)return;
    const cap=t.userData.cap||1080,k=Math.min(1,cap/Math.max(vw,vh));
    const w=Math.max(2,Math.round(vw*k)),h=Math.max(2,Math.round(vh*k));
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;t.userData.lastW=w}
    try{ctx.drawImage(v,0,0,w,h)}catch(e){return}
    t.needsUpdate=true;frames++};
  if(v.requestVideoFrameCallback){
    const cb=()=>{bump();v.requestVideoFrameCallback(cb)};
    v.requestVideoFrameCallback(cb);
  }else{
    let last=-1;
    (function loop(){if(v.currentTime!==last){last=v.currentTime;bump()}requestAnimationFrame(loop)})();
  }
  return t;
}
function getSlot(q){
  q=(q==='sd')?'sd':((q==='user'&&userURL)?'user':'hd');
  if(pool[q])return pool[q];
  const v=document.createElement('video');
  const list=(q==='user'&&userURL)?[userURL]:(q==='sd'?SRC_SD:SRC_HD);
  list.forEach(u=>{const s=document.createElement('source');s.src=u;v.appendChild(s)});
  v.loop=true;v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.crossOrigin='anonymous';
  v.style.cssText='position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:-10px;top:-10px';
  document.documentElement.appendChild(v);
  v.addEventListener('loadeddata',()=>{if(q==='hd'||q==='user')ready=true;refresh();
    if(!manualPause){const p=v.play();if(p&&p.catch)p.catch(()=>{})}});
  const tex=makeTex(v);
  pool[q]={v,tex};
  v.load();
  return pool[q];
}
function refresh(){objs.forEach(o=>{if(o.material&&o.material.map)o.material.map.needsUpdate=true})}
// مقاس الرفع = قد إيه السطح كبير على الشاشة بالبكسل (بحد أدنى 480 وأقصى 1440)
function updCap(){try{
  const H=(window.renderer&&renderer.domElement)?renderer.domElement.height:(window.innerHeight||844);
  const f=(H/2)/Math.tan(((cam&&cam.fov)||60)*Math.PI/360);
  objs.forEach(o=>{const tex=o.material&&o.material.map;if(!tex||!tex.userData||!tex.userData.cv)return;
   let px=1080;try{if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
    const r=o.geometry.boundingSphere.radius*(o.scale.x||1);const d=Math.max(.3,cam.position.distanceTo(o.position));
    px=Math.round(2*r*f/d)}catch(e){}
   tex.userData.cap=Math.max(480,Math.min(1440,px))})
 }catch(e){}}
setInterval(updCap,1000);

function place(obj,dist){
  const dir=new THREE.Vector3();cam.getWorldDirection(dir);
  const p=cam.position.clone().add(dir.clone().multiplyScalar(dist||3.2));
  obj.position.set(p.x,1.15,p.z);
  obj.lookAt(cam.position.x,1.15,cam.position.z);
  return obj;
}
function wantQ(mesh){                     // دقة حسب حجم السطح على الشاشة
  if(userURL)return 'user';
  try{
    const H=window.innerHeight||844;
    const fov=(cam.fov||60)*Math.PI/180;
    if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
    const r=mesh.geometry.boundingSphere.radius;
    const d=Math.max(0.4,cam.position.distanceTo(mesh.getWorldPosition(TMP)));
    const px=(2*r*H)/(2*d*Math.tan(fov/2));
    return px>=300?'hd':'sd';
  }catch(e){return 'hd'}
}
function setQ(mesh,q){
  const s=getSlot(q);
  if(mesh.material.map!==s.tex){mesh.material.map=s.tex;mesh.material.needsUpdate=true;swaps++}
  mesh.userData.q=q;
  const p=s.v.play();if(p&&p.catch)p.catch(()=>{});
}
function addCurved(q){
  const s=getSlot(q||'hd');
  const g=new THREE.CylinderGeometry(1.15,1.15,1.30,64,1,true,Math.PI*0.55,Math.PI*0.9);
  const m=new THREE.MeshBasicMaterial({map:s.tex,side:THREE.DoubleSide,toneMapped:false});
  const mesh=new THREE.Mesh(g,m);
  mesh.rotation.y=Math.PI;      // يبص ناحية الكاميرا
  mesh.name='فيديو منحني';
  mesh.userData.q=q||'hd';
  const holder=new THREE.Group();holder.add(mesh);
  place(holder,3.0);
  S.add(holder);objs.push(mesh);
  recs.push({k:'curved',obj:holder});
  return holder;
}
function addCube(q){
  const s=getSlot(q||'hd');
  const g=new THREE.BoxGeometry(0.9,0.9,0.9);
  const m=new THREE.MeshBasicMaterial({map:s.tex,toneMapped:false});
  const mesh=new THREE.Mesh(g,m);
  mesh.name='فيديو مكعب';
  mesh.userData.q=q||'hd';
  place(mesh,2.6);
  try{ // زق المكعب جنب الشاشة عشان الاتنين يبانوا مع بعض
    const d=cam.getWorldDirection(new THREE.Vector3());
    const rt=new THREE.Vector3().crossVectors(d,new THREE.Vector3(0,1,0)).normalize();
    mesh.position.addScaledVector(rt,1.35);
  }catch(e){}
  S.add(mesh);objs.push(mesh);
  recs.push({k:'cube',obj:mesh});
  return mesh;
}
function play(){
  manualPause=false;
  Object.keys(pool).forEach(q=>{const p=pool[q].v.play();if(p&&p.catch)p.catch(()=>{})});
  return true;
}
function pause(){manualPause=true;Object.keys(pool).forEach(q=>pool[q].v.pause());return true}

// إيقاف الفيديو لما كل سطح بيستخدمه يخرج من الكادر
const fr=new THREE.Frustum(),mtx=new THREE.Matrix4(),sph=new THREE.Sphere();
function visible(mesh){
  try{
    mtx.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    fr.setFromProjectionMatrix(mtx);
    if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
    sph.copy(mesh.geometry.boundingSphere).applyMatrix4(mesh.matrixWorld);
    return fr.intersectsSphere(sph);
  }catch(e){return true}
}
setInterval(()=>{
  if(!objs.length)return;
  const vis={hd:false,sd:false},need={hd:false,sd:false};
  objs.forEach(o=>{
    const w=wantQ(o);
    if(w!==o.userData.q)setQ(o,w);
    need[o.userData.q]=true;
    if(visible(o))vis[o.userData.q]=true;
  });
  Object.keys(pool).forEach(q=>{
    const s=pool[q];if(!s)return;
    if(need[q]&&vis[q]){if(s.v.paused&&!manualPause){const p=s.v.play();if(p&&p.catch)p.catch(()=>{})}}
    else if(!s.v.paused)s.v.pause();
  });
},700);

function stats(){
  const s=pool.user||pool.hd||{},v=s.v;
  return JSON.stringify({
    ready,rs:v?v.readyState:-1,w:v?v.videoWidth:0,h:v?v.videoHeight:0,
    t:v?+v.currentTime.toFixed(2):-1,paused:v?v.paused:null,
    objs:objs.length,frames,swaps,slots:Object.keys(pool),
    qs:objs.map(o=>o.userData.q),
    canPlayWebm:v?v.canPlayType('video/webm; codecs="vp9"'):'',
    canPlayMp4:v?v.canPlayType('video/mp4; codecs="avc1.42E01E"'):''
  });
}
function setNote(t){note=t;const n=document.getElementById('vnote');if(n)n.textContent=t;}
function useUserFile(file){
  try{
    if(!file)return 'nofile';
    if(userURL)URL.revokeObjectURL(userURL);
    userURL=URL.createObjectURL(file);
    if(pool.user){try{pool.user.v.pause();pool.user.v.remove()}catch(e){};delete pool.user}
    const s=getSlot('user');
    s.v.muted=true;manualPause=false;
    if(!objs.length){addCurved('user');addCube('user')}
    objs.forEach(o=>{o.material.map=s.tex;o.material.needsUpdate=true;o.userData.q='user'});
    const p=s.v.play();if(p&&p.catch)p.catch(()=>{});
    note='';
    return 'ok';
  }catch(e){return 'ERR '+e.message}
}
let finp=null;
function fileInput(){
  if(finp)return finp;
  finp=document.createElement('input');
  finp.type='file';finp.accept='video/*';finp.id='vidfile';
  finp.style.cssText='position:fixed;left:-100px;top:-100px;width:1px;height:1px;opacity:0';
  finp.addEventListener('change',()=>{const f=finp.files&&finp.files[0];if(f)useUserFile(f)});
  document.documentElement.appendChild(finp);
  return finp;
}
function buildPanel(){
  if(panel)return panel;
  panel=document.createElement('section');panel.id='vidp';
  panel.style.cssText='position:fixed;left:8px;right:8px;top:52px;background:#12161d;color:#dfe8f5;border:1px solid #2a3648;border-radius:12px;padding:8px;z-index:2147483000;font-size:12px;direction:rtl;box-sizing:border-box;font-family:inherit';
  panel.innerHTML='<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-start">'
    +'<button id="vcur" style="background:#1f5c33;color:#dff;border:1px solid #2f8a4e;border-radius:8px;padding:6px 10px">شاشة منحنية</button>'
    +'<button id="vcub" style="background:#222c3a;color:#cfe;border:1px solid #33445c;border-radius:8px;padding:6px 10px">مكعب</button>'
    +'<button id="vply" style="background:#222c3a;color:#cfe;border:1px solid #33445c;border-radius:8px;padding:6px 10px">تشغيل</button>'
    +'<button id="vpau" style="background:#222c3a;color:#cfe;border:1px solid #33445c;border-radius:8px;padding:6px 10px">إيقاف</button>'
    +'<button id="vfilebtn" style="background:#1c3d5c;color:#dff;border:1px solid #2f6ea8;border-radius:8px;padding:6px 10px">فيديو من جهازك</button>'
    +'</div><div id="vnote" style="margin-top:6px;color:#7b8ba3;font-size:11px">الفيديو صامت تلقائياً (شرط التشغيل التلقائي في المتصفح). اختار أي فيديو من جهازك.</div>';
  document.documentElement.appendChild(panel);
  if(note)setNote(note);
  $('vcur').onclick=()=>{addCurved('hd');play()};
  $('vcub').onclick=()=>{addCube('hd');play()};
  $('vply').onclick=play;
  $('vpau').onclick=pause;
  $('vfilebtn').onclick=()=>fileInput().click();
  return panel;
}
function snap(r){
  const o=r.obj,p=o.position,q=o.rotation;
  const mesh=(r.k==='cube'?o:o.children[0]);
  return {t:'vid',k:r.k,x:+p.x.toFixed(3),y:+p.y.toFixed(3),z:+p.z.toFixed(3),ry:+q.y.toFixed(3),s:1,q:(mesh&&mesh.userData.q)||'hd'};
}
function clearAll(){
  recs.slice().forEach(r=>{try{if(r.obj&&r.obj.parent)r.obj.parent.remove(r.obj)}catch(e){}});
  recs.length=0;
  objs=objs.filter(o=>o&&o.parent);
}
function rebuild(rec){
  const qq=(rec.q==='user')?'hd':rec.q;
  if(rec.q==='user')setNote('الفيديو اللي كان على السطح من جهازك مش محفوظ في ملف الغرفة — اختار نفس الفيديو تاني.');
  const o=(rec.k==='cube'?addCube(qq):addCurved(qq));
  o.position.set(rec.x||0,rec.y||1,rec.z||0);
  o.rotation.y=rec.ry||0;
  play();
  return o;
}
function hookSave(){
  if(window.__vidSaveHook)return;window.__vidSaveHook=1;
  const orig=JSON.stringify;
  JSON.stringify=function(v){
    try{
      if(v&&typeof v==='object'&&!Array.isArray(v)&&v.items&&Array.isArray(v.items)&&('W' in v)&&recs.length&&!v.__vidDone){
        const copy={};for(const k in v)copy[k]=v[k];
        copy.vids=recs.map(snap);
        copy.__vidDone=1;
        return orig.call(this,copy);
      }
    }catch(e){}
    return orig.apply(this,arguments);
  };
}
function hookLoad(){
  if(window.__vidLoadHook||typeof window.loadRoom!=='function')return false;
  window.__vidLoadHook=1;
  const orig=window.loadRoom;
  window.loadRoom=function(d){
    const r=orig.apply(this,arguments);
    try{ (d&&Array.isArray(d.vids)?d.vids:[]).forEach(v=>rebuild(v)) }catch(e){}
    return r;
  };
  try{
    const lf=document.getElementById('lf');
    if(lf)lf.addEventListener('change',()=>{
      const f=lf.files&&lf.files[0];if(!f)return;
      f.text().then(t=>{
        let d=null;try{d=JSON.parse(t)}catch(e){}
        if(d&&Array.isArray(d.vids))setTimeout(()=>{
          if(window.__vidLfTok===lf.files[0])return;
          window.__vidLfTok=lf.files[0];
          clearAll();
          d.vids.forEach(v=>{try{rebuild(v)}catch(e){}});
        },900);
      });
    },true);
  }catch(e){}
  return true;
}
function dock(){
  const dl=$('del'),b=document.createElement('button');b.id='vidopen';b.textContent='🎬 فيديو';
  (dl?dl.parentNode:document.body).insertBefore(b,dl);
  b.onclick=()=>{
    if(!panel){const p=buildPanel();p.style.display='block';return}
    panel.style.display=(getComputedStyle(panel).display==='none'?'block':'none');
  };
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dock);else setTimeout(dock,700);
hookSave();
let tries=0;const liv=setInterval(()=>{if(hookLoad()||++tries>20)clearInterval(liv)},500);
function diag(){
  const d=new THREE.Vector3();
  return JSON.stringify(objs.map(o=>{
    o.getWorldPosition(TMP);
    cam.getWorldDirection(d);
    const to=TMP.clone().sub(cam.position);
    let px='x';
    try{const H=window.innerHeight||844;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
      const r=o.geometry.boundingSphere.radius;const dd=Math.max(.4,cam.position.distanceTo(o.getWorldPosition(TMP)));
      px=Math.round((2*r*H)/(2*dd*Math.tan((cam.fov||60)*Math.PI/360)))}catch(e){px='ERR '+e.message}
    return {q:o.userData.q,want:wantQ(o),vis:visible(o),dist:+cam.position.distanceTo(TMP).toFixed(2),
      dot:+d.dot(to.normalize()).toFixed(2),px};
  }));
}
window.vidApi={addCurved,addCube,play,pause,stats,diag,rebuild,useUserFile,fileInput,get recs(){return recs},get pool(){return pool}};
// زرار البانل جوه الشريط المخفي (#bot): نضيفه لكارت «حركة» عشان يبقى واصل
(function addTile(){try{const g=window.kuApi&&kuApi.G&&kuApi.G.find(x=>x[0]==='move');
 if(g){if(!g[3].some(t=>t[2]==='#vidopen'))g[3].push(['🎬','سطح فيديو','#vidopen']);return}
 }catch(e){}setTimeout(addTile,600)})();
})();

;(function(){const vp=document.getElementById('vp');if(!vp)return;
 [...vp.querySelectorAll('label')].forEach(l=>{const t=l.firstChild;if(t&&t.nodeType===3&&/طول الشخص/.test(t.textContent))t.textContent='طول السطح (م)'})})();

;(function(){if(document.getElementById("kk-item-ld"))return;var s=document.createElement("script");s.id="kk-item-ld";s.src="models-data/md-item.js";document.body.appendChild(s)})();

;(function(){if(document.getElementById("kk-zfix-ld"))return;var s=document.createElement("script");s.id="kk-zfix-ld";s.src="models-data/md-zfix.js";document.body.appendChild(s)})();
