// v2 only: three viewport modes (like Blender): solid grey @ pixel ratio 1 (default), materials @ 2, render @ highest.
// Solid grey swaps the materials only for the duration of each render call, so no other module ever sees the grey material.
// Render mode draws on demand: a cheap preview while the view moves, one full-quality still when it stops.
(function(){
if(window.viewApi||typeof R==='undefined'||typeof S==='undefined'||typeof size!=='function')return;
const DPR=window.devicePixelRatio||1;
const MODES={solid:{n:'رمادي',pr:1,q:false},mat:{n:'ملوّن',pr:Math.min(DPR,2),q:false},render:{n:'رندر',pr:Math.min(DPR,3),q:true}};
const GREY={};const grey=side=>GREY[side]||(GREY[side]=new THREE.MeshStandardMaterial({color:0xb9b9bd,roughness:.95,metalness:0,side}));
let mode='solid';try{const v=localStorage.getItem('rs_view');if(MODES[v])mode=v}catch(e){}
const eligible=m=>m&&!m.isShaderMaterial&&m.depthTest!==false&&!(m.isMeshBasicMaterial&&!m.map)&&!m.isLineBasicMaterial&&!m.isPointsMaterial&&!m.isSpriteMaterial;
const saved=[];
function swap(root){root.traverse(o=>{if(!(o.isMesh||o.isSkinnedMesh)||!o.visible)return;const m=o.material;if(Array.isArray(m)||!eligible(m))return;if(o.userData.marker||o.userData.lit)return;saved.push(o,m);o.material=grey(m.side===THREE.DoubleSide?THREE.DoubleSide:THREE.FrontSide)})}
function restore(){for(let i=0;i<saved.length;i+=2)saved[i].material=saved[i+1];saved.length=0}
const orig=R.render.bind(R);
R.render=function(s,c){let on=false;try{on=mode==='solid'&&!window.__vmExport&&!(typeof xBusy!=='undefined'&&xBusy)}catch(e){on=mode==='solid'}
 if(!on)return orig(s,c);swap(s);try{return orig(s,c)}finally{restore()}};

// ---- on-demand rendering for رندر ----
const stats=window.__vmStats={preview:0,full:0,skip:0};
let lastSig=null,lastMove=0,settled=false,settledAt=0,again=false;
const sigOf=()=>{const p=cam.position,q=cam.quaternion;let h=p.x*3+p.y*5+p.z*7+q.x*11+q.y*13+q.z*17+q.w*19+cam.zoom*23+cam.fov+R.domElement.width*.01+R.domElement.height*.02+items.length*29;
 items.forEach(o=>{h+=o.position.x*3+o.position.y*5+o.position.z*7+o.rotation.x+o.rotation.y*2+o.rotation.z*3+o.scale.x*11+(o.visible?1:0)});return h};
function poke(){lastMove=performance.now();settled=false;again=false}
['pointerup','input','change','click'].forEach(ev=>document.addEventListener(ev,poke,true));
addEventListener('resize',poke);
const od=window.draw;
if(typeof od==='function')window.draw=function(){
 if(mode!=='render'||window.__vmExport)return od.apply(this,arguments);
 const now=performance.now();let playing=false;try{playing=!!kfPlay}catch(e){}
 const s=sigOf();if(s!==lastSig){lastSig=s;poke()}if(playing)poke();
 if(now-lastMove<350){stats.preview++;const c=comp;comp=null;try{return od.apply(this,arguments)}finally{comp=c}}
 if(!settled){stats.full++;settled=true;settledAt=now;again=true;return od.apply(this,arguments)}
 if(again&&now-settledAt>2500){stats.full++;again=false;return od.apply(this,arguments)}
 stats.skip++};
const shot=document.getElementById('shot');
if(shot)shot.addEventListener('click',()=>{window.__vmExport=1;setTimeout(()=>{window.__vmExport=0;poke()},0)},true);
function setPR(pr){if(Math.abs(R.getPixelRatio()-pr)>.01){R.setPixelRatio(pr);size()}}
function apply(m,persist){mode=m;const d=MODES[m];
 try{if(d.q){Object.assign(Q,{env:true,ao:true,bloom:true,aa:true,soft:true,hq:true})}else{Object.assign(Q,{env:false,ao:false,bloom:false,aa:false,soft:false,hq:false})}}catch(e){}
 setPR(d.pr);try{compKey='x';applyQ()}catch(e){}
 if(typeof comp!=='undefined'&&comp){try{comp.setPixelRatio(d.pr);comp.setSize(innerWidth,innerHeight)}catch(e){}}
 [...strip.children].forEach(b=>{if(b.dataset.k)b.classList.toggle('on',b.dataset.k===m)});ref.style.display=m==='render'?'':'none';poke();
 if(persist){try{localStorage.setItem('rs_view',m)}catch(e){}}}
// one thin Blender-style header strip: a single row of segments, swiped sideways when it outgrows the width
const strip=document.createElement('div');strip.id='rs-vm';
Object.keys(MODES).forEach(k=>{const b=document.createElement('button');b.dataset.k=k;b.textContent=MODES[k].n;b.onclick=()=>apply(k,true);strip.appendChild(b)});
const ref=document.createElement('button');ref.id='rs-vm-ref';ref.textContent='↻';ref.setAttribute('aria-label','تحديث الصورة');ref.onclick=()=>{settled=false;lastMove=0;again=false};strip.appendChild(ref);
const modesEl=document.getElementById('rs-modes');
function place(){const r=modesEl?modesEl.getBoundingClientRect():null;strip.style.top=Math.round(r&&r.height?r.bottom:100)+'px'}
if(modesEl&&window.ResizeObserver)new ResizeObserver(place).observe(modesEl);addEventListener('resize',place);
const st=document.createElement('style');
st.textContent='#rs-vm{position:fixed;left:0;right:0;top:calc(100px + env(safe-area-inset-top));height:36px;z-index:78;display:flex;align-items:center;gap:4px;padding:4px 8px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;background:rgba(11,12,14,.82);border-bottom:1px solid rgba(255,255,255,.08);direction:rtl;touch-action:pan-x}#rs-vm::-webkit-scrollbar{display:none}#rs-vm button{flex:none;min-height:28px;padding:0 12px;border:0;border-radius:9px;background:rgba(255,255,255,.06);color:#dcdee4;font:500 12px "IBM Plex Sans Arabic",sans-serif;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.75)}#rs-vm button.on{background:#e9e9ec;color:#050506;text-shadow:none}#rs-vm-ref{font-size:15px!important;padding:0 10px!important}#rs-prog{top:calc(146px + env(safe-area-inset-top))!important}';
document.head.appendChild(st);document.body.appendChild(strip);
window.viewApi={set:k=>apply(k,true),get:()=>mode,refresh:()=>ref.click()};
apply(mode,false);place();
})();
