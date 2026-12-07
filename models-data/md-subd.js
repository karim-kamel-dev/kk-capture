// v2: subdivision surface (Catmull-Clark) on the selected object, with levels and a way back.
// The object keeps its original geometry, so رجوع restores it exactly.
(function(){
if(window.subdApi||typeof THREE==='undefined'||typeof S==='undefined')return;
const RK=p=>Math.round(p.x*1e4)+','+Math.round(p.y*1e4)+','+Math.round(p.z*1e4);
function matIdxAt(g,ti){
 const gs=g.groups;if(!gs||!gs.length)return 0;const p=ti*3;
 for(const gr of gs){if(p>=gr.start&&p<gr.start+gr.count)return gr.materialIndex}
 return 0;
}
// weld a mesh's triangles by position, merge coplanar neighbours into polygons, keep a material per face
function meshFaces(m){
 m.updateWorldMatrix(true,false);
 const g=m.geometry,pos=g.attributes.position;
 const idx=g.index?Array.from(g.index.array):[...Array(pos.count).keys()];
 const mats=Array.isArray(m.material)?m.material:[m.material];
 const mid=new Map();const mobId=ob=>{let i=mid.get(ob);if(i===undefined){i=mid.size;mid.set(ob,i)}return i};
 // weld per material object: a wall stored as an inside face plus an outside face is two surfaces,
 // not one zero-thickness shell
 const V=[],vm=new Map(),T=[];
 for(let i=0;i+2<idx.length;i+=3){
  const mi=matIdxAt(g,i/3),mob=mobId(mats[mi]||mats[0]);
  const t=[];
  for(let k=0;k<3;k++){
   const gi=idx[i+k];
   const p=new THREE.Vector3().fromBufferAttribute(pos,gi).applyMatrix4(m.matrixWorld);
   const kk=mob+':'+RK(p);let id=vm.get(kk);
   if(id===undefined){id=V.length;V.push(p.clone());vm.set(kk,id)}
   t.push(id);
  }
  if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2])continue;
  T.push({v:t,mat:mi,surf:mob});
 }
 const fn=T.map(t=>{const A=V[t.v[0]],B=V[t.v[1]],C=V[t.v[2]];
  const n=new THREE.Vector3().subVectors(B,A).cross(new THREE.Vector3().subVectors(C,A));
  return n.lengthSq()<1e-16?new THREE.Vector3(0,1,0):n.normalize()});
 const em=new Map();
 T.forEach((t,ti)=>{for(let k=0;k<3;k++){const a=t.v[k],b=t.v[(k+1)%3],kk=a<b?a+'_'+b:b+'_'+a;
  let e=em.get(kk);if(!e){e={t:[]};em.set(kk,e)}e.t.push(ti)}});
 const fOf=new Array(T.length).fill(-1),groups=[];
 T.forEach((t,ti)=>{
  if(fOf[ti]>=0)return;
  const fid=groups.length,grp=[ti],q=[ti];fOf[ti]=fid;
  while(q.length){
   const cur=T[q.pop()];
   for(let k=0;k<3;k++){
    const a=cur.v[k],b=cur.v[(k+1)%3],kk=a<b?a+'_'+b:b+'_'+a;
    const e=em.get(kk);if(!e)continue;
    for(const nt of e.t){
     if(fOf[nt]>=0)continue;
     const o=T[nt];
     if(o.mat!==t.mat||o.surf!==t.surf)continue;
     if(fn[nt].dot(fn[ti])<.9995)continue;
     fOf[nt]=fid;grp.push(nt);q.push(nt);
    }
   }
  }
  groups.push({t:grp,mat:t.mat,surf:t.surf});
 });
 const faces=[];
 groups.forEach(f=>{
  const cn=new Map(),dir=new Map();
  f.t.forEach(ti=>{const t=T[ti];for(let k=0;k<3;k++){const a=t.v[k],b=t.v[(k+1)%3],kk=a<b?a+'_'+b:b+'_'+a;
   cn.set(kk,(cn.get(kk)||0)+1);if(!dir.has(kk))dir.set(kk,[a,b])}});
  const nx=new Map();let st=null;
  cn.forEach((n,kk)=>{if(n!==1)return;const d=dir.get(kk);nx.set(d[0],d[1]);if(st===null)st=d[0]});
  if(st===null)return;
  const loop=[];let cur=st,guard=0;
  while(guard++<20000){loop.push(cur);const n2=nx.get(cur);if(n2===undefined)return;if(n2===st)break;cur=n2}
  if(loop.length>=3)faces.push({v:loop,mat:f.mat,surf:f.surf});
 });
 // hand back one vertex set per surface so Catmull-Clark never mixes an inside and an outside face
 const out=[];
 const byS=new Map();
 faces.forEach(f=>{let a=byS.get(f.surf);if(!a){a={V:[],F:[],map:new Map()};byS.set(f.surf,a)}
  a.F.push({v:f.v.map(i=>{let id=a.map.get(i);if(id===undefined){id=a.V.length;a.V.push(V[i].clone());a.map.set(i,id)}return id}),mat:f.mat})});
 byS.forEach(a=>out.push(a));
 return {surfs:out};
}
// one Catmull-Clark step: returns quads as explicit points, welded back by the caller
function ccStep(V,F){
 const fp=F.map(f=>{const c=new THREE.Vector3();f.v.forEach(i=>c.add(V[i]));return c.multiplyScalar(1/f.v.length)});
 const em=new Map();
 F.forEach((f,fi)=>{const n=f.v.length;for(let k=0;k<n;k++){const a=f.v[k],b=f.v[(k+1)%n],kk=a<b?a+'_'+b:b+'_'+a;
  let e=em.get(kk);if(!e){e={a,b,fs:[]};em.set(kk,e)}e.fs.push(fi)}});
 const ep=new Map();
 em.forEach((e,kk)=>{
  const A=V[e.a],B=V[e.b];
  if(e.fs.length===2)ep.set(kk,A.clone().add(B).add(fp[e.fs[0]]).add(fp[e.fs[1]]).multiplyScalar(.25));
  else ep.set(kk,A.clone().add(B).multiplyScalar(.5));
 });
 const nv=[];
 for(let i=0;i<V.length;i++){
  const fAdj=[],eMid=[],bnd=[];
  em.forEach((e,kk)=>{
   if(e.a!==i&&e.b!==i)return;
   eMid.push(V[e.a].clone().add(V[e.b]).multiplyScalar(.5));
   if(e.fs.length===2){e.fs.forEach(fi=>{if(fAdj.indexOf(fi)<0)fAdj.push(fi)})}
   else bnd.push(kk);
  });
  const P=V[i];
  if(bnd.length>=2){
   const m1=em.get(bnd[0]),m2=em.get(bnd[bnd.length-1]);
   const a1=V[m1.a].clone().add(V[m1.b]).multiplyScalar(.5);
   const a2=V[m2.a].clone().add(V[m2.b]).multiplyScalar(.5);
   const d1=new THREE.Vector3().subVectors(V[m1.a],V[m1.b]).normalize();
   const d2=new THREE.Vector3().subVectors(V[m2.a],V[m2.b]).normalize();
   if(Math.abs(d1.dot(d2))<0.9)nv.push(P.clone());
   else nv.push(a1.add(a2).add(P.clone().multiplyScalar(6)).multiplyScalar(1/8));
  }else if(!eMid.length){
   nv.push(P.clone());
  }else{
   const n=eMid.length;
   const Fv=new THREE.Vector3();fAdj.forEach(fi=>Fv.add(fp[fi]));Fv.multiplyScalar(1/Math.max(fAdj.length,1));
   const Rv=new THREE.Vector3();eMid.forEach(q=>Rv.add(q));Rv.multiplyScalar(1/eMid.length);
   nv.push(Fv.add(Rv.multiplyScalar(2)).add(P.clone().multiplyScalar(n-3)).multiplyScalar(1/n));
  }
 }
 const out=[];
 F.forEach((f,fi)=>{
  const n=f.v.length;
  for(let k=0;k<n;k++){
   const vk=f.v[k],vnext=f.v[(k+1)%n],vprev=f.v[(k-1+n)%n];
   const eNext=vk<vnext?vk+'_'+vnext:vnext+'_'+vk;
   const ePrev=vprev<vk?vprev+'_'+vk:vk+'_'+vprev;
   const b=ep.get(eNext),c=ep.get(ePrev);
   if(!b||!c)continue;
   out.push({pts:[nv[vk],b,fp[fi],c],mat:f.mat});
  }
 });
 return out;
}
function levelsOf(V,F,n){
 let cur={V,F};
 for(let l=0;l<n;l++){
  const quads=ccStep(cur.V,cur.F);
  const NV=[],vm=new Map(),NF=[];
  quads.forEach(q=>{
   const ids=q.pts.map(p=>{const k=RK(p);let id=vm.get(k);if(id===undefined){id=NV.length;NV.push(p.clone());vm.set(k,id)}return id});
   const u=new Set(ids);
   if(u.size<4)return;
   NF.push({v:ids,mat:q.mat});
  });
  cur={V:NV,F:NF};
 }
 return cur;
}
function buildFor(m,level){
 const core=meshFaces(m);
 if(!core.surfs.length)return null;
 const parts=core.surfs.map(su=>({mat:su.F.length?su.F[0].mat:0,res:levelsOf(su.V,su.F,level)}));
 const res={V:[],F:[]};
 parts.forEach(p=>{const base=res.V.length;p.res.V.forEach(v=>res.V.push(v));
  p.res.F.forEach(f=>res.F.push({v:f.v.map(i=>i+base),mat:p.mat}))});
 if(!res.F.length)return null;
 const inv=new THREE.Matrix4().copy(m.matrixWorld).invert();
 const P=[],IDX=[],GRP=[];const matIdx=new Map(),weld=new Map();
 const mats=Array.isArray(m.material)?m.material.slice():[m.material];
 res.F.forEach(f=>{
  let mi=matIdx.get(f.mat);if(mi===undefined){mi=mats.length;mats.push(mats[f.mat]||mats[0]);matIdx.set(f.mat,mi)}
  const ids=f.v.map(i=>{
   const lp=res.V[i].clone().applyMatrix4(inv);
   const key=lp.x.toFixed(5)+','+lp.y.toFixed(5)+','+lp.z.toFixed(5);
   let id=weld.get(key);
   if(id===undefined){id=P.length/3;P.push(lp.x,lp.y,lp.z);weld.set(key,id)}
   return id;
  });
  for(let k=1;k+1<ids.length;k++){
   const at=IDX.length;
   IDX.push(ids[0],ids[k],ids[k+1]);
   let g=GRP.find(x=>x.materialIndex===mi);
   if(!g){GRP.push({start:at,count:3,materialIndex:mi})}else g.count+=3;
  }
 });
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
 geo.setIndex(IDX);
 geo.computeVertexNormals();
 try{
  const on=m.geometry.attributes.normal,op=m.geometry.attributes.position;
  if(on&&op&&on.count===op.count){
   const ow=[],owN=[];
   for(let i=0;i<op.count;i++){
    const v=new THREE.Vector3().fromBufferAttribute(op,i).applyMatrix4(m.matrixWorld);
    ow.push(v);owN.push(new THREE.Vector3().fromBufferAttribute(on,i))
   }
   const nn=geo.attributes.normal,np=geo.attributes.position;
   for(let i=0;i<np.count;i++){
    const v=new THREE.Vector3().fromBufferAttribute(np,i).applyMatrix4(m.matrixWorld);
    let bi=-1,bd=1e9;
    for(let j=0;j<ow.length;j++){const d=ow[j].distanceToSquared(v);if(d<bd){bd=d;bi=j}}
    if(bi>=0&&owN[bi].lengthSq()>1e-9){nn.setXYZ(i,owN[bi].x,owN[bi].y,owN[bi].z)}
   }
   nn.needsUpdate=true;
  }
 }catch(e){}
 GRP.forEach(g=>geo.addGroup(g.start,g.count,g.materialIndex));
 return {geo,mats,verts:P.length/3,tris:IDX.length/3};
}
function meshesOf(obj){const ms=[];obj.traverse(o=>{if(o.isMesh&&!o.userData.shadow&&o.geometry&&o.geometry.attributes.position)ms.push(o)});return ms}
function apply(obj,level){
 if(!obj)return null;
 level=Math.max(0,Math.min(4,level|0));
 if(!obj.userData.__subd){
  obj.userData.__subd=meshesOf(obj).map(m=>({m,geo:m.geometry,mat:m.material}));
 }
 const saved=obj.userData.__subd;
 // start from the originals every time, so levels up and down are exact
 saved.forEach(r=>{r.m.geometry=r.geo;r.m.material=r.mat});
 let verts=0,tris=0;
 if(level>0){
  saved.forEach(r=>{
   const b=buildFor(r.m,level);
   if(!b)return;
   r.m.geometry=b.geo;r.m.material=b.mats;
   verts+=b.verts;tris+=b.tris;
  });
 }
 obj.userData.__subdLevel=level;
 try{if(obj.userData.shape)obj.userData.edited=true}catch(e){}
 return {level,verts,tris};
}
function revert(obj){
 if(!obj||!obj.userData.__subd)return null;
 const saved=obj.userData.__subd;
 saved.forEach(r=>{try{if(r.m.geometry&&r.m.geometry!==r.geo)r.m.geometry.dispose()}catch(e){}
  r.m.geometry=r.geo;r.m.material=r.mat});
 delete obj.userData.__subd;obj.userData.__subdLevel=0;
 return {level:0};
}
function cost(obj,level){
 const ms=meshesOf(obj);let v=0,t=0;
 ms.forEach(m=>{const core=meshFaces(m);const r=levelsOf(core.V,core.F,level);
  let faces=r.F.length;v+=r.V.length;t+=faces*2});
 return {verts:v,quads:t/2};
}
function cur(){try{return (typeof sel!=='undefined')?sel:null}catch(e){return null}}
function roomBlocked(o){
 return false;
}
function up(){
 const o=cur();if(!o){if(window.alert)alert('اختار مجسم الأول');return}
 if(roomBlocked(o))return;
 const lv=(o.userData.__subdLevel||0)+1;
 if(lv>4){if(window.alert)alert('أربع مستويات كفاية — ده أقصى حاجة');return}
 const r=apply(o,lv);
 if(window.alert&&r)alert('ساب ديفيجن '+lv+' · '+r.verts+' رأس · '+r.tris+' مثلث');
 try{draw()}catch(e){}
}
function down(){
 const o=cur();if(!o){if(window.alert)alert('اختار مجسم الأول');return}
 if(roomBlocked(o))return;
 const lv=(o.userData.__subdLevel||0)-1;
 if(lv<=0){revert(o);if(window.alert)alert('رجعت للشكل الأصلي');try{draw()}catch(e){}return}
 const r=apply(o,lv);
 if(window.alert&&r)alert('ساب ديفيجن '+lv+' · '+r.verts+' رأس · '+r.tris+' مثلث');
 try{draw()}catch(e){}
}
window.subdApi={apply,revert,cost,up,down,level:o=>(o&&o.userData.__subdLevel)||0,dbg:m=>{const c=meshFaces(m);return {surfs:c.surfs.length,faces:c.surfs.map(x=>x.F.length),lv:c.surfs.map(x=>{const r=levelsOf(x.V,x.F,1);return r.F.length})}}};
try{
 const a=document.createElement('button');a.id='subdup';a.style.display='none';a.onclick=up;document.body.appendChild(a);
 const b=document.createElement('button');b.id='subddown';b.style.display='none';b.onclick=down;document.body.appendChild(b);
 if(window.kkAct){window.kkAct['#subdup']=up;window.kkAct['#subddown']=down}
}catch(e){}
})();
