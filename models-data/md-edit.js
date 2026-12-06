// v2 only: وضع تعديل الشبكة (Edit Mode) — أساس: نقط / أضلاع / أوش على أي مجسم
// بيانات قابلة للتعديل (رؤوس موحّدة + أضلاع + أوش + جيران) قبل أي أداة.
(function(){
if(window.edApi||typeof THREE==='undefined'||typeof cam==='undefined'||typeof S==='undefined')return;
let on=false,mode='v',obj=null,mesh=null,core=null;
const selV=new Set(),selE=new Set(),selF=new Set();
let root=null,pV=null,pVH=null,lE=null,lEH=null,fF=null,bar=null;
const COL={base:0x9fb4d6,sel:0xffd34d};

function buildCore(m){
 const g=m.geometry,pos=g.attributes.position;
 const idx=g.index?Array.from(g.index.array):[...Array(pos.count).keys()];
 const K=(x,y,z)=>Math.round(x*1e4)+','+Math.round(y*1e4)+','+Math.round(z*1e4);
 const vmap=new Map(),V=[],T=[];
 for(let i=0;i+2<idx.length;i+=3){
  const tri=[];
  for(let k=0;k<3;k++){
   const p=new THREE.Vector3().fromBufferAttribute(pos,idx[i+k]);
   const kk=K(p.x,p.y,p.z);let id=vmap.get(kk);
   if(id===undefined){id=V.length;V.push({p:p.clone(),g:[]});vmap.set(kk,id)}
   V[id].g.push(idx[i+k]);
   tri.push(id);
  }
  if(tri[0]===tri[1]||tri[1]===tri[2]||tri[0]===tri[2])continue;
  const A=V[tri[0]].p,B=V[tri[1]].p,C=V[tri[2]].p;
  const n=new THREE.Vector3().subVectors(B,A).cross(new THREE.Vector3().subVectors(C,A));
  if(n.lengthSq()<1e-14)continue;
  T.push({v:tri,n:n.normalize(),g:i/3});
 }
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
 E.forEach(e=>{const fs=new Set(e.t.map(ti=>fOf[ti]));if(fs.size<2)return;
  const kk=e.a<e.b?e.a+'_'+e.b:e.b+'_'+e.a;emap2.set(kk,E2.length);E2.push({a:e.a,b:e.b,t:e.t})});
 const vf=V.map(()=>[]),ve=V.map(()=>[]);
 T.forEach((t,ti)=>t.v.forEach(vi=>vf[vi].push(ti)));
 E2.forEach((e,ei)=>{ve[e.a].push(ei);ve[e.b].push(ei)});
 return {mesh:m,V,E:E2,T,F,fOf,vf,ve,emap:emap2};
}

function discTex(){
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
 x.beginPath();x.arc(32,32,26,0,7);x.fillStyle='#fff';x.fill();
 x.lineWidth=5;x.strokeStyle='rgba(0,0,0,.55)';x.stroke();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const DISC=discTex();

function clearRoot(){if(root&&root.parent)root.parent.remove(root);root=null;pV=pVH=lE=lEH=fF=null;}
function paintBase(){
 clearRoot();
 root=new THREE.Group();root.renderOrder=9;
 const vg=new THREE.BufferGeometry();vg.setAttribute('position',new THREE.Float32BufferAttribute(core.V.flatMap(v=>[v.p.x,v.p.y,v.p.z]),3));
 pV=new THREE.Points(vg,new THREE.PointsMaterial({size:9,sizeAttenuation:false,map:DISC,color:COL.base,transparent:true,depthTest:false,depthWrite:false}));
 pV.renderOrder=10;
 const eg=new THREE.BufferGeometry();const ep=[];
 core.E.forEach(e=>{const a=core.V[e.a].p,b=core.V[e.b].p;ep.push(a.x,a.y,a.z,b.x,b.y,b.z)});
 eg.setAttribute('position',new THREE.Float32BufferAttribute(ep,3));
 lE=new THREE.LineSegments(eg,new THREE.LineBasicMaterial({color:COL.base,transparent:true,opacity:.75,depthTest:false,depthWrite:false}));
 lE.renderOrder=10;
 root.add(lE);root.add(pV);
 mesh.add(root);
 paintSel();
}
function paintSel(){
 if(!root)return;
 if(pVH){root.remove(pVH);pVH.geometry.dispose();pVH=null}
 if(lEH){root.remove(lEH);lEH.geometry.dispose();lEH=null}
 if(fF){root.remove(fF);fF.geometry.dispose();fF=null}
 if(selV.size){
  const a=[];selV.forEach(i=>{const p=core.V[i].p;a.push(p.x,p.y,p.z)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
  pVH=new THREE.Points(g,new THREE.PointsMaterial({size:15,sizeAttenuation:false,map:DISC,color:COL.sel,transparent:true,depthTest:false,depthWrite:false}));
  pVH.renderOrder=12;root.add(pVH);
 }
 if(selE.size){
  const a=[];selE.forEach(i=>{const e=core.E[i];const p=core.V[e.a].p,q=core.V[e.b].p;a.push(p.x,p.y,p.z,q.x,q.y,q.z)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
  lEH=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:COL.sel,depthTest:false,depthWrite:false}));
  lEH.renderOrder=12;root.add(lEH);
 }
 if(selF.size){
  const a=[];
  selF.forEach(fi=>{core.F[fi].t.forEach(ti=>{const t=core.T[ti];t.v.forEach(vi=>{const p=core.V[vi].p;a.push(p.x,p.y,p.z)})})});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
  fF=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:COL.sel,transparent:true,opacity:.45,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));
  fF.renderOrder=11;root.add(fF);
 }
}
function clearSel(){selV.clear();selE.clear();selF.clear();paintSel();hud()}

function scr(p){const r=document.getElementById('c').getBoundingClientRect();
 const v=p.clone().applyMatrix4(mesh.matrixWorld).project(cam);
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
 const h=ray.intersectObject(mesh,false)[0];
 if(!h||h.faceIndex==null)return -1;
 const ti=core.T.findIndex(t=>t.g===h.faceIndex);
 return ti>=0?core.fOf[ti]:-1;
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
 const st=document.createElement('style');st.textContent=`#ed-bar{position:fixed;top:calc(176px + env(safe-area-inset-top));left:8px;z-index:79;display:none;flex-direction:column;gap:6px;direction:rtl}
#ed-bar .row{display:flex;gap:6px}
#ed-bar button{min-height:38px;padding:0 12px;border-radius:11px;background:rgba(16,17,21,.92);border:1px solid rgba(255,255,255,.14);color:#dfe3ea;font:600 12px system-ui,sans-serif}
#ed-bar button.on{background:rgba(76,201,240,.18);border-color:rgba(76,201,240,.6);color:#9fd8ff}
#ed-bar #ed-cnt{font:600 11px system-ui,sans-serif;color:#8f96a3;padding:2px 4px}`;
 document.head.appendChild(st);
 bar=document.createElement('div');bar.id='ed-bar';
 const r1=document.createElement('div');r1.className='row';
 [['v','نقطة'],['e','ضلع'],['f','وش']].forEach(([k,n])=>{const b=document.createElement('button');b.dataset.m=k;b.textContent=n;b.onclick=()=>setMode(k);r1.appendChild(b)});
 const r2=document.createElement('div');r2.className='row';
 const x=document.createElement('button');x.textContent='✕ خروج';x.onclick=()=>exit();
 const c=document.createElement('div');c.id='ed-cnt';
 r2.appendChild(x);r2.appendChild(c);
 bar.appendChild(r1);bar.appendChild(r2);
 document.body.appendChild(bar);
 return bar;
}
function setMode(m){mode=m;if(bar)[...bar.querySelectorAll('button[data-m]')].forEach(b=>b.classList.toggle('on',b.dataset.m===m));
 if(m==='v'){selE.clear();selF.clear()}else if(m==='e'){selV.clear();selF.clear()}else{selV.clear();selE.clear()}
 paintSel();hud();}
function firstMesh(o){let m=null;o.traverse(x=>{if(!m&&x.isMesh&&!x.userData.shadow)m=x});return m}
function enter(o){
 if(on)exit();
 o=o||(typeof sel!=='undefined'?sel:null);
 if(!o){if(window.alert)alert('اختار مجسم من المشهد الأول');return false}
 const m=firstMesh(o);
 if(!m){if(window.alert)alert('المجسم ده مفيهوش شبكة قابلة للتعديل');return false}
 obj=o;mesh=m;core=buildCore(m);
 if(!core.T.length){if(window.alert)alert('الشبكة دي مش قابلة للتعديل');obj=mesh=core=null;return false}
 on=true;selV.clear();selE.clear();selF.clear();
 paintBase();setMode(mode);
 bar_().style.display='flex';
 const cv=document.getElementById('c');if(cv)cv.style.cursor='crosshair';
 window.__edOn=true;
 try{window.gizApi&&gizApi.show&&gizApi.show()}catch(e){}
 return true;
}
function exit(){
 if(!on)return;
 clearRoot();
 if(root&&mesh)mesh.remove(root);
 on=false;window.__edOn=false;
 if(bar)bar.style.display='none';
 selV.clear();selE.clear();selF.clear();
 obj=mesh=core=null;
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
 const wp=mesh.getWorldPosition(new THREE.Vector3());
 const dist=cam.position.distanceTo(wp);
 const hgt=2*Math.tan(cam.fov*Math.PI/360)*Math.max(.2,dist);
 const wpp=hgt/r.height;
 const inv=new THREE.Matrix4().copy(mesh.matrixWorld).invert();
 const rl=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0).transformDirection(inv);
 const ul=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1).transformDirection(inv);
 dragMv={vs,base,x,y,wpp,rl,ul};return true;
}
function syncGeom(vs){
 const pos=mesh.geometry.attributes.position;
 vs.forEach(vi=>core.V[vi].g.forEach(gi=>{const p=core.V[vi].p;pos.setXYZ(gi,p.x,p.y,p.z)}));
 pos.needsUpdate=true;
 try{mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();mesh.geometry.computeBoundingBox()}catch(e){}
}
function refreshOverlay(){
 if(!root)return;
 const setP=(o,list)=>{if(!o)return;const a=o.geometry.attributes.position;
  for(let i=0;i<list.length;i++)a.setXYZ(i,list[i].x,list[i].y,list[i].z);
  a.needsUpdate=true;o.geometry.computeBoundingSphere()};
 setP(pV,core.V.map(v=>v.p));
 if(lE){const arr=[];core.E.forEach(e=>{arr.push(core.V[e.a].p);arr.push(core.V[e.b].p)});setP(lE,arr)}
 if(pVH){const arr=[];selV.forEach(i=>arr.push(core.V[i].p));setP(pVH,arr)}
 if(lEH){const arr=[];selE.forEach(i=>{const e=core.E[i];arr.push(core.V[e.a].p);arr.push(core.V[e.b].p)});setP(lEH,arr)}
 if(fF){const arr=[];selF.forEach(fi=>core.F[fi].t.forEach(ti=>core.T[ti].v.forEach(vi=>arr.push(core.V[vi].p))));setP(fF,arr)}
}
function applyMove(x,y){
 if(!dragMv)return;
 window.__edMoves=(window.__edMoves||0)+1;
 const dx=x-dragMv.x,dy=y-dragMv.y;
 const d=dragMv.rl.clone().multiplyScalar(dx*dragMv.wpp).add(dragMv.ul.clone().multiplyScalar(-dy*dragMv.wpp));
 dragMv.vs.forEach((vi,k)=>{core.V[vi].p.copy(dragMv.base[k]).add(d)});
 syncGeom(dragMv.vs);refreshOverlay();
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
 const wasTap=!d0.moved,mv=d0.mv;d0=null;dragMv=null;
 if(wasTap)tapAt(e.clientX,e.clientY);
},true);
// keep the edited object selected while editing
const _sel=window.select;
if(typeof _sel==='function')window.select=function(o){if(on&&o&&o!==obj)return;return _sel.apply(this,arguments)};
// hidden trigger for the v2 shell
{const b=document.createElement('button');b.id='edopen';b.style.display='none';b.onclick=()=>{if(on)exit();else enter()};document.body.appendChild(b)}
window.edApi={enter,exit,isOn:()=>on,mode:()=>mode,setMode,tapAt,pts:()=>selVerts().map(i=>({i,p:core.V[i].p.toArray().map(v=>+v.toFixed(3))})),moves:()=>window.__edMoves||0,state:()=>({on,mode,obj:obj&&obj.userData&&obj.userData.name,v:selV.size,e:selE.size,f:selF.size,V:core?core.V.length:0,E:core?core.E.length:0,F:core?core.F.length:0,T:core?core.T.length:0}),clearSel};
})();
