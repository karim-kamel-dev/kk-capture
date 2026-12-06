// v2 only: وضع تعديل الشبكة (Edit Mode) — أساس: نقط / أضلاع / أوش على أي مجسم
// بيانات قابلة للتعديل (رؤوس موحّدة + أضلاع + أوش + جيران) قبل أي أداة.
(function(){
if(window.edApi||typeof THREE==='undefined'||typeof cam==='undefined'||typeof S==='undefined')return;
let on=false,mode='v',obj=null,mesh=null,meshes=[],core=null,lockAxis=null;
const selV=new Set(),selE=new Set(),selF=new Set();
let root=null,pV=null,lE=null,fF=null,bar=null;
const COL={base:0x9fb4d6,sel:0xffd34d};

function buildCore(ms){
 if(!Array.isArray(ms))ms=[ms];
 const K=(x,y,z)=>Math.round(x*1e4)+','+Math.round(y*1e4)+','+Math.round(z*1e4);
 const vmap=new Map(),V=[],T=[];
 ms.forEach(m=>{
  m.updateWorldMatrix(true,false);
  const g=m.geometry,pos=g.attributes.position;
  const idx=g.index?Array.from(g.index.array):[...Array(pos.count).keys()];
  const tmp=new THREE.Vector3();
  for(let i=0;i+2<idx.length;i+=3){
   const tri=[];
   for(let k=0;k<3;k++){
    const gi=idx[i+k];
    tmp.fromBufferAttribute(pos,gi).applyMatrix4(m.matrixWorld);
    const kk=K(tmp.x,tmp.y,tmp.z);let id=vmap.get(kk);
    if(id===undefined){id=V.length;V.push({p:tmp.clone(),refs:[]});vmap.set(kk,id)}
    const vv=V[id];
    if(!vv.refs.some(r=>r.m===m&&r.gi===gi))vv.refs.push({m,gi});
    tri.push(id);
   }
   if(tri[0]===tri[1]||tri[1]===tri[2]||tri[0]===tri[2])continue;
   const A=V[tri[0]].p,B=V[tri[1]].p,C=V[tri[2]].p;
   const n=new THREE.Vector3().subVectors(B,A).cross(new THREE.Vector3().subVectors(C,A));
   if(n.lengthSq()<1e-14)continue;
   T.push({v:tri,n:n.normalize(),g:i/3,m});
  }
 });
 const E=[],emap=new Map();
 T.forEach((t,ti)=>{for(let k=0;k<3;k++){
  const a=t.v[k],b=t.v[(k+1)%3],kk=a<b?a+'_'+b:b+'_'+a;
  let ei=emap.get(kk);if(ei===undefined){ei=E.length;E.push({a,b,t:[]});emap.set(kk,ei)}
  E[ei].t.push(ti);}});
 const F=[],fOf=new Array(T.length).fill(-1);
 T.forEach((t,ti)=>{
  if(fOf[ti]>=0)return;
  const fid=F.length,grp=[ti],q=[ti];fOf[ti]=fid;
  while(q.length){const cur=T[q.pop()];
   for(let k=0;k<3;k++){const a=cur.v[k],b=cur.v[(k+1)%3],ei=emap.get(a<b?a+'_'+b:b+'_'+a);
    for(const nt of E[ei].t){if(fOf[nt]>=0)continue;if(T[nt].n.dot(cur.n)>.9995){fOf[nt]=fid;grp.push(nt);q.push(nt)}}}}
  F.push({t:grp,n:T[grp[0]].n.clone()});
 });
 const E2=[],emap2=new Map();
 E.forEach(e=>{
  const fs=[...new Set(e.t.map(ti=>fOf[ti]))];
  if(e.t.length>1){
   if(fs.length===1)return;
   if(fs.length===2&&Math.abs(F[fs[0]].n.dot(F[fs[1]].n))>0.9995)return;
  }
  const kk=e.a<e.b?e.a+'_'+e.b:e.b+'_'+e.a;emap2.set(kk,E2.length);E2.push({a:e.a,b:e.b,t:e.t})});
 const vf=V.map(()=>[]),ve=V.map(()=>[]);
 T.forEach((t,ti)=>t.v.forEach(vi=>vf[vi].push(ti)));
 E2.forEach((e,ei)=>{ve[e.a].push(ei);ve[e.b].push(ei)});
 return {meshes:ms,V,E:E2,T,F,fOf,vf,ve,emap:emap2};
}

function discTex(){
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
 x.beginPath();x.arc(32,32,26,0,7);x.fillStyle='#fff';x.fill();
 x.lineWidth=5;x.strokeStyle='rgba(0,0,0,.55)';x.stroke();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const DISC=discTex();

function clearRoot(){if(root&&root.parent)root.parent.remove(root);root=null;pV=lE=fF=null;}
function paintBase(){
 clearRoot();
 root=new THREE.Group();root.renderOrder=9;
 const vg=new THREE.BufferGeometry();
 vg.setAttribute('position',new THREE.Float32BufferAttribute(core.V.flatMap(v=>[v.p.x,v.p.y,v.p.z]),3));
 vg.setAttribute('color',new THREE.Float32BufferAttribute(new Array(core.V.length*3).fill(1),3));
 pV=new THREE.Points(vg,new THREE.PointsMaterial({size:9,sizeAttenuation:false,map:DISC,color:0xffffff,vertexColors:true,transparent:true,depthTest:false,depthWrite:false}));
 pV.renderOrder=10;
 const eg=new THREE.BufferGeometry();const ep=[];
 core.E.forEach(e=>{const a=core.V[e.a].p,b=core.V[e.b].p;ep.push(a.x,a.y,a.z,b.x,b.y,b.z)});
 eg.setAttribute('position',new THREE.Float32BufferAttribute(ep,3));
 eg.setAttribute('color',new THREE.Float32BufferAttribute(new Array(ep.length).fill(1),3));
 lE=new THREE.LineSegments(eg,new THREE.LineBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:.8,depthTest:false,depthWrite:false}));
 lE.renderOrder=10;
 root.add(lE);root.add(pV);
 (typeof S!=='undefined'&&S?S:mesh).add(root);
 paintSel();
}
function paintSel(){
 if(!root)return;
 const cb=new THREE.Color(COL.base),cs=new THREE.Color(COL.sel);
 if(pV&&pV.geometry.attributes.color){const a=pV.geometry.attributes.color;
  for(let i=0;i<core.V.length;i++){const c=selV.has(i)?cs:cb;a.setXYZ(i,c.r,c.g,c.b)}a.needsUpdate=true}
 if(lE&&lE.geometry.attributes.color){const a=lE.geometry.attributes.color;let k=0;
  core.E.forEach((e,i)=>{const c=selE.has(i)?cs:cb;for(let j=0;j<2;j++){a.setXYZ(k++,c.r,c.g,c.b)}});a.needsUpdate=true}
 if(fF){root.remove(fF);fF.geometry.dispose();fF=null}
 if(selF.size){
  const a=[];
  selF.forEach(fi=>{core.F[fi].t.forEach(ti=>{const t=core.T[ti];t.v.forEach(vi=>{const p=core.V[vi].p;a.push(p.x,p.y,p.z)})})});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
  fF=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:COL.sel,transparent:true,opacity:.4,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));
  fF.renderOrder=11;root.add(fF);
 }
}
function clearSel(){selV.clear();selE.clear();selF.clear();paintSel();hud()}

function scr(p){const r=document.getElementById('c').getBoundingClientRect();
 const v=p.clone().project(cam);
 return {x:(v.x*.5+.5)*r.width+r.left,y:(-v.y*.5+.5)*r.height+r.top,z:v.z};}
function pickVertex(x,y){
 let best=-1,bd=26;
 core.V.forEach((v,i)=>{const s=scr(v.p);const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=i}});
 return best;
}
function pickEdge(x,y){
 let best=-1,bd=26;
 core.E.forEach((e,i)=>{const a=scr(core.V[e.a].p),b=scr(core.V[e.b].p);
  const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy;let t=L?((x-a.x)*dx+(y-a.y)*dy)/L:0;t=Math.max(0,Math.min(1,t));
  const d=Math.hypot(x-(a.x+dx*t),y-(a.y+dy*t));if(d<bd){bd=d;best=i}});
 return best;
}
function pickFace(x,y){
 const r=document.getElementById('c').getBoundingClientRect();
 ray.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1),cam);
 const hits=ray.intersectObjects(core.meshes,false);
 for(const h of hits){if(h.faceIndex==null)continue;
  const ti=core.T.findIndex(t=>t.m===h.object&&t.g===h.faceIndex);
  if(ti>=0)return core.fOf[ti]}
 return -1;
}
function tapAt(x,y){
 if(mode==='v'){const i=pickVertex(x,y);if(i<0){clearSel();return}selV.has(i)?selV.delete(i):selV.add(i);paintSel();hud();return}
 if(mode==='e'){const i=pickEdge(x,y);if(i<0){clearSel();return}selE.has(i)?selE.delete(i):selE.add(i);paintSel();hud();return}
 const i=pickFace(x,y);if(i<0){clearSel();return}selF.has(i)?selF.delete(i):selF.add(i);paintSel();hud();
}

function hud(){
 const h=document.getElementById('ed-cnt');if(!h)return;
 const n=mode==='v'?selV.size:mode==='e'?selE.size:selF.size;
 h.textContent=(mode==='v'?'رؤوس ':mode==='e'?'أضلاع ':'أوش ')+n;
}
function bar_(){
 if(bar)return bar;
 const st=document.createElement('style');st.textContent=`#ed-bar{position:fixed;left:8px;right:8px;bottom:calc(122px + env(safe-area-inset-bottom));z-index:79;display:none;flex-direction:column;gap:5px;direction:rtl;padding:5px;border-radius:14px;background:rgba(10,11,13,.93);border:1px solid rgba(255,255,255,.13);box-shadow:0 6px 22px rgba(0,0,0,.45)}
#ed-bar .row{display:flex;align-items:center;gap:5px;flex-wrap:nowrap}
#ed-bar button[data-m]{min-width:46px;padding:0 8px;display:flex;align-items:center;justify-content:center}
#ed-bar button svg{width:17px;height:17px;display:block}
#ed-bar #ed-tip{position:absolute;top:-27px;right:50%;transform:translateX(50%);background:rgba(10,11,13,.97);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:3px 10px;font:600 11px system-ui,sans-serif;color:#e6eaf0;opacity:0;transition:opacity .12s;pointer-events:none}
#ed-bar #ed-tip.on{opacity:1}
#ed-bar button{flex:0 0 auto;min-height:36px;padding:0 11px;border-radius:10px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#e6eaf0;font:600 12px system-ui,sans-serif}
#ed-bar button.on{background:rgba(76,201,240,.22);border-color:rgba(76,201,240,.65);color:#bfe8ff}
#ed-bar button.ax{min-width:34px;padding:0 8px;font-size:11px;opacity:.6}
#ed-bar button.ax.on{opacity:1}
#ed-bar button#ed-x{background:rgba(224,86,86,.14);border-color:rgba(224,86,86,.4);color:#ffb4b4;font-size:13px}
#ed-bar #ed-cnt{flex:1 1 auto;min-width:80px;text-align:center;font:600 11px system-ui,sans-serif;color:#cfd6e0;white-space:nowrap}`;
 document.head.appendChild(st);
 bar=document.createElement('div');bar.id='ed-bar';
 const r1=document.createElement('div');r1.className='row';
 const IC={v:'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.4" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".45"/><circle cx="8" cy="8" r="2.7" fill="currentColor"/></svg>',
  e:'<svg viewBox="0 0 16 16"><line x1="3.6" y1="12.4" x2="12.4" y2="3.6" stroke="currentColor" stroke-width="1.7"/><circle cx="3.6" cy="12.4" r="2" fill="currentColor"/><circle cx="12.4" cy="3.6" r="2" fill="currentColor"/></svg>',
  f:'<svg viewBox="0 0 16 16"><rect x="3.1" y="3.1" width="9.8" height="9.8" rx="1.1" fill="currentColor"/></svg>'};
 const tip=document.createElement('div');tip.id='ed-tip';
 [['v','نقطة'],['e','ضلع'],['f','وش']].forEach(([k,n])=>{
  const b=document.createElement('button');b.dataset.m=k;b.dataset.word=n;b.innerHTML=IC[k];
  b.onclick=()=>setMode(k);
  let ht=null;
  b.addEventListener('pointerdown',()=>{ht=setTimeout(()=>{tip.textContent=n;tip.classList.add('on')},420)});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>{clearTimeout(ht);tip.classList.remove('on')}));
  r1.appendChild(b)});
 r1.appendChild(tip);
 const c=document.createElement('div');c.id='ed-cnt';r1.appendChild(c);
 const x=document.createElement('button');x.id='ed-x';x.textContent='✕ خروج';x.onclick=()=>exit();r1.appendChild(x);
 const r2=document.createElement('div');r2.className='row';
 [['','حر'],['x','X'],['y','Y'],['z','Z']].forEach(([k,n])=>{const b=document.createElement('button');b.dataset.ax=k;b.textContent=n;b.className='ax';b.onclick=()=>{lockAxis=k||null;paintBar()};r2.appendChild(b)});
 bar.appendChild(r1);bar.appendChild(r2);
 document.body.appendChild(bar);
 return bar;
}
function paintBar(){
 if(!bar)return;
 [...bar.querySelectorAll('button[data-m]')].forEach(b=>b.classList.toggle('on',b.dataset.m===mode));
 [...bar.querySelectorAll('button[data-ax]')].forEach(b=>b.classList.toggle('on',!!lockAxis&&b.dataset.ax===lockAxis));
}
function setMode(m){mode=m;paintBar();
 if(m==='v'){selE.clear();selF.clear()}else if(m==='e'){selV.clear();selF.clear()}else{selV.clear();selE.clear()}
 paintSel();hud();}
function firstMesh(o){let m=null;o.traverse(x=>{if(!m&&x.isMesh&&!x.userData.shadow)m=x});return m}
function bigMesh(o){let best=null,bt=-1;o.traverse(x=>{if(!x.isMesh||x.userData.shadow)return;
 const g=x.geometry;if(!g||!g.attributes||!g.attributes.position)return;
 const n=g.index?g.index.count:g.attributes.position.count;if(n>bt){bt=n;best=x}});return best}
let lastTap=null;
function meshesOf(o){const out=[];o.traverse(x=>{if(x.isMesh&&!x.userData.shadow&&x.geometry&&x.geometry.attributes&&x.geometry.attributes.position&&x.geometry.attributes.position.count)out.push(x)});return out}
function enter(o,meshHint){
 if(on)exit();
 o=o||(typeof sel!=='undefined'?sel:null);
 if(!o){if(window.alert)alert('اختار مجسم من المشهد الأول');return false}
 let ms=meshesOf(o);
 if(!ms.length){if(window.alert)alert('المجسم ده مفيهوش شبكة قابلة للتعديل');return false}
 let tot=0;ms.forEach(m=>{tot+=(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)});
 if(tot>240000){const big=bigMesh(o);ms=big?[big]:ms.slice(0,1)}
 obj=o;meshes=ms;mesh=ms[0];core=buildCore(ms);
 if(!core.T.length){if(window.alert)alert('الشبكة دي مش قابلة للتعديل');obj=mesh=null;meshes=[];core=null;return false}
 on=true;selV.clear();selE.clear();selF.clear();
 paintBase();setMode(mode);
 bar_().style.display='flex';
 const cv=document.getElementById('c');if(cv)cv.style.cursor='crosshair';
 window.__edOn=true;
 try{if(window.gizApi&&gizApi.set){window.__edGiz=gizApi.mode();if(window.__edGiz!=='none')gizApi.set('none')}}catch(e){}
 return true;
}
function exit(){
 if(!on)return;
 clearRoot();
 if(root&&mesh)mesh.remove(root);
 on=false;window.__edOn=false;
 if(bar)bar.style.display='none';
 selV.clear();selE.clear();selF.clear();
 obj=mesh=core=null;meshes=[];
 try{if(window.__edGiz&&window.gizApi&&gizApi.set){gizApi.set(window.__edGiz)}window.__edGiz=null}catch(e){}
 const cv=document.getElementById('c');if(cv)cv.style.cursor='';
}
// ---- move tool: drag a selected vertex / edge / face ----
let dragMv=null;
function selVerts(){const s=new Set();
 if(mode==='v')selV.forEach(i=>s.add(i));
 else if(mode==='e')selE.forEach(ei=>{s.add(core.E[ei].a);s.add(core.E[ei].b)});
 else selF.forEach(fi=>core.F[fi].t.forEach(ti=>core.T[ti].v.forEach(v=>s.add(v))));
 return [...s]}
function hitSel(x,y){
 if(mode==='v'){const i=pickVertex(x,y);return i>=0&&selV.has(i)}
 if(mode==='e'){const i=pickEdge(x,y);return i>=0&&selE.has(i)}
 const f=pickFace(x,y);return f>=0&&selF.has(f);
}
function startMove(x,y){
 const vs=selVerts();if(!vs.length)return false;
 const base=vs.map(i=>core.V[i].p.clone());
 const r=document.getElementById('c').getBoundingClientRect();
 const ctr=new THREE.Vector3();vs.forEach(i=>ctr.add(core.V[i].p));ctr.multiplyScalar(1/vs.length);
 const dist=cam.position.distanceTo(ctr);
 const hgt=2*Math.tan(cam.fov*Math.PI/360)*Math.max(.2,dist);
 const wpp=hgt/r.height;
 const rl=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0).normalize();
 const ul=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1).normalize();
 const dir=lockAxis?new THREE.Vector3(lockAxis==='x'?1:0,lockAxis==='y'?1:0,lockAxis==='z'?1:0):null;
 dragMv={vs,base,x,y,wpp,rl,ul,dir};return true;
}
function syncGeom(vs,final){
 const touched=new Set(),invs=new Map();
 vs.forEach(vi=>core.V[vi].refs.forEach(r=>{
  if(!invs.has(r.m))invs.set(r.m,new THREE.Matrix4().copy(r.m.matrixWorld).invert());
  const p=core.V[vi].p.clone().applyMatrix4(invs.get(r.m));
  r.m.geometry.attributes.position.setXYZ(r.gi,p.x,p.y,p.z);touched.add(r.m)}));
 // mid-drag: only positions; normals and bounds once, when the finger lifts
 touched.forEach(m=>{const g=m.geometry;g.attributes.position.needsUpdate=true;
  if(!final)return;
  try{g.computeVertexNormals();if(g.attributes.normal)g.attributes.normal.needsUpdate=true;g.computeBoundingSphere();g.computeBoundingBox()}catch(e){}});
 if(final&&obj)obj.userData.edited=true;
}
function refreshOverlay(){
 if(!root)return;
 if(pV){const a=pV.geometry.attributes.position;
  for(let i=0;i<core.V.length;i++){const p=core.V[i].p;a.setXYZ(i,p.x,p.y,p.z)}
  a.needsUpdate=true;pV.geometry.computeBoundingSphere()}
 if(lE){const a=lE.geometry.attributes.position;let k=0;
  core.E.forEach(e=>{const p=core.V[e.a].p,q=core.V[e.b].p;a.setXYZ(k++,p.x,p.y,p.z);a.setXYZ(k++,q.x,q.y,q.z)});
  a.needsUpdate=true;lE.geometry.computeBoundingSphere()}
 if(fF){const a=fF.geometry.attributes.position;let k=0;
  selF.forEach(fi=>core.F[fi].t.forEach(ti=>core.T[ti].v.forEach(vi=>{const p=core.V[vi].p;a.setXYZ(k++,p.x,p.y,p.z)})));
  a.needsUpdate=true}
}
function applyMove(x,y){
 if(!dragMv)return;
 window.__edMoves=(window.__edMoves||0)+1;
 const dx=x-dragMv.x,dy=y-dragMv.y;
 let d=dragMv.rl.clone().multiplyScalar(dx*dragMv.wpp).add(dragMv.ul.clone().multiplyScalar(-dy*dragMv.wpp));
 if(dragMv.dir){const w=dx*dragMv.wpp*dragMv.rl.dot(dragMv.dir)-dy*dragMv.wpp*dragMv.ul.dot(dragMv.dir);d=dragMv.dir.clone().multiplyScalar(w)}
 dragMv.vs.forEach((vi,k)=>{core.V[vi].p.copy(dragMv.base[k]).add(d)});
 syncGeom(dragMv.vs,false);refreshOverlay();
}
// taps: capture on window; a real drag still orbits (page handlers keep running)
let d0=null;
window.addEventListener('pointerdown',e=>{
 if(!on)return;
 if(e.target&&e.target.closest&&e.target.closest('#ed-bar,#rs,#rs-pie,#rs-nav,#rs-vm'))return;
 d0={x:e.clientX,y:e.clientY,id:e.pointerId,moved:0};
 try{if(hitSel(e.clientX,e.clientY)&&startMove(e.clientX,e.clientY)){d0.mv=1;e.stopPropagation()}}catch(err){}
 setTimeout(()=>{try{drag=null}catch(err){}},0);
},true);
window.addEventListener('pointermove',e=>{
 if(!on||!d0||e.pointerId!==d0.id)return;
 const d=Math.hypot(e.clientX-d0.x,e.clientY-d0.y);
 if(d>3)d0.moved=1;
 if(d0.mv&&d>2){applyMove(e.clientX,e.clientY);e.stopPropagation()}
},true);
window.addEventListener('pointerup',e=>{
 if(!on||!d0||e.pointerId!==d0.id)return;
 const wasTap=!d0.moved,mv=d0.mv,md=dragMv;d0=null;dragMv=null;
 if(!wasTap&&md)try{syncGeom(md.vs,true)}catch(err){}
 if(wasTap)tapAt(e.clientX,e.clientY);
},true);
// the room is a model too: tap a wall in object mode and it selects like any item
(function(){
 const cv=document.getElementById('c');if(!cv)return;
 cv.addEventListener('pointerup',e=>{
  if(window.__edOn)return;
  try{
   if(typeof reditOn!=='undefined'&&reditOn)return;
   if(typeof room==='undefined'||typeof furn==='undefined'||typeof ray==='undefined')return;
   const r=cv.getBoundingClientRect();
   ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),cam);
   const hf=ray.intersectObjects(furn.children,true).find(h=>h.object&&h.object.isMesh&&!h.object.userData.shadow);
   const rm=[];room.traverse(x=>{if(x.isMesh&&!x.userData.shadow)rm.push(x)});
   const hr=ray.intersectObjects(rm,false)[0];
   if(hr&&(!hf||hr.distance<hf.distance)){
    if(!room.userData.name)room.userData.name='الغرفة';
    lastTap={obj:room,mesh:hr.object};
    if(typeof sel==='undefined'||sel!==room)select(room);
   }else if(hf){let o=hf.object;while(o&&o.parent!==furn)o=o.parent;if(o&&o.parent===furn)lastTap={obj:o,mesh:hf.object}}
  }catch(err){}
 },true);
})();
// keep the edited object selected while editing
const _sel=window.select;
if(typeof _sel==='function')window.select=function(o){if(on&&o&&o!==obj)return;return _sel.apply(this,arguments)};
// hidden trigger for the v2 shell
{const b=document.createElement('button');b.id='edopen';b.style.display='none';b.onclick=()=>{if(on)exit();else enter()};document.body.appendChild(b)}
window.edApi={enter,exit,isOn:()=>on,mode:()=>mode,setMode,tapAt,lock:(a)=>{lockAxis=a||null;paintBar();return lockAxis},lockAxis:()=>lockAxis,screen:()=>core?core.V.map(v=>{const s=scr(v.p);return [Math.round(s.x),Math.round(s.y)]}):[],pts:()=>selVerts().map(i=>({i,p:core.V[i].p.toArray().map(v=>+v.toFixed(3))})),moves:()=>window.__edMoves||0,state:()=>({on,mode,obj:obj&&obj.userData&&obj.userData.name,v:selV.size,e:selE.size,f:selF.size,V:core?core.V.length:0,E:core?core.E.length:0,F:core?core.F.length:0,T:core?core.T.length:0}),clearSel};
})();
