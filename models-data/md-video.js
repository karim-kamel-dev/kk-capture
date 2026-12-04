// 🎬 فيديو على سطح 3D — شاشة منحنية ومكعب. محلي
(function(){
"use strict";
if(window.vidApi)return;
const $=id=>document.getElementById(id);
const SRC=['models-data/vid-demo.webm','models-data/vid-demo.mp4'];
let vid=null,tex=null,objs=[],panel=null,ready=false;

function makeVideo(){
  if(vid)return vid;
  vid=document.createElement('video');
  SRC.forEach(u=>{const s=document.createElement('source');s.src=u;vid.appendChild(s)});
  vid.loop=true;vid.muted=true;vid.playsInline=true;vid.setAttribute('playsinline','');
  vid.crossOrigin='anonymous';
  vid.style.cssText='position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:-10px;top:-10px';
  document.documentElement.appendChild(vid);
  vid.addEventListener('loadeddata',()=>{ready=true;refresh()});
  vid.load();
  tex=new THREE.VideoTexture(vid);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.minFilter=THREE.LinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.generateMipmaps=false;
  return vid;
}
function refresh(){objs.forEach(o=>{if(o.material&&o.material.map)o.material.map.needsUpdate=true})}

function place(obj,dist){
  const dir=new THREE.Vector3();cam.getWorldDirection(dir);
  const p=cam.position.clone().add(dir.clone().multiplyScalar(dist||3.2));
  obj.position.set(p.x,1.15,p.z);
  obj.lookAt(cam.position.x,1.15,cam.position.z);
  return obj;
}
function addCurved(){
  makeVideo();
  const g=new THREE.CylinderGeometry(1.15,1.15,1.30,64,1,true,Math.PI*0.55,Math.PI*0.9);
  const m=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,toneMapped:false});
  const mesh=new THREE.Mesh(g,m);
  mesh.rotation.y=Math.PI;      // يبص ناحية الكاميرا
  mesh.name='فيديو منحني';
  const holder=new THREE.Group();holder.add(mesh);
  place(holder,3.0);
  S.add(holder);objs.push(mesh);
  try{if(typeof items!=='undefined'&&items)items.push(holder)}catch(e){}
  return holder;
}
function addCube(){
  makeVideo();
  const g=new THREE.BoxGeometry(0.9,0.9,0.9);
  const m=new THREE.MeshBasicMaterial({map:tex,toneMapped:false});
  const mesh=new THREE.Mesh(g,m);
  mesh.name='فيديو مكعب';
  place(mesh,2.6);
  S.add(mesh);objs.push(mesh);
  try{if(typeof items!=='undefined'&&items)items.push(mesh)}catch(e){}
  return mesh;
}
function play(){makeVideo();const p=vid.play();if(p&&p.catch)p.catch(()=>{});return true}
function pause(){if(vid)vid.pause();return true}
function stats(){
  return JSON.stringify({
    ready,rs:vid?vid.readyState:-1,w:vid?vid.videoWidth:0,h:vid?vid.videoHeight:0,
    t:vid?+vid.currentTime.toFixed(2):-1,paused:vid?vid.paused:null,
    objs:objs.length,canPlayWebm:vid?vid.canPlayType('video/webm; codecs="vp9"'):'',
    canPlayMp4:vid?vid.canPlayType('video/mp4; codecs="avc1.42E01E"'):''
  });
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
    +'</div><div style="margin-top:6px;color:#7b8ba3;font-size:11px">الفيديو صامت تلقائياً (شرط التشغيل التلقائي في المتصفح).</div>';
  document.documentElement.appendChild(panel);
  $('vcur').onclick=()=>{addCurved();play()};
  $('vcub').onclick=()=>{addCube();play()};
  $('vply').onclick=play;
  $('vpau').onclick=pause;
  return panel;
}
function dock(){
  const dl=$('del'),b=document.createElement('button');b.id='vidopen';b.textContent='🎬 فيديو';
  (dl?dl.parentNode:document.body).insertBefore(b,dl);
  b.onclick=()=>{const p=buildPanel();p.style.display=(p.style.display==='none'?'block':'none')};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dock);else setTimeout(dock,700);
window.vidApi={addCurved,addCube,play,pause,stats,get video(){return vid}};
})();
