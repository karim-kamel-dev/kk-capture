// ===== مكتبة الخامات (خامات إجرائية + تكرار/دوران/بروز) =====
(function(){
"use strict";
const $=id=>document.getElementById(id);
const SZ=256;
function rnd(i,j,s){let h=(i*374761393+j*668265263+s*982451653)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295}
function vn(x,y,f,s){const X=x*f/SZ,Y=y*f/SZ,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,su=u*u*(3-2*u),sv=v*v*(3-2*v),m=f|0;
 const a=rnd(i%m,j%m,s),b=rnd((i+1)%m,j%m,s),c=rnd(i%m,(j+1)%m,s),d=rnd((i+1)%m,(j+1)%m,s);return a+(b-a)*su+(c-a)*sv+(a-b-c+d)*su*sv}
function fbm(x,y,s,o=4,f0=4){let t=0,a=.5,f=f0;for(let k=0;k<o;k++){t+=a*vn(x,y,f,s+k);a*=.5;f*=2}return t}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function paint(fn){const c=document.createElement('canvas');c.width=c.height=SZ;const x=c.getContext('2d'),im=x.createImageData(SZ,SZ);
 for(let y=0;y<SZ;y++)for(let X=0;X<SZ;X++){const p=fn(X,y),k=(y*SZ+X)*4;im.data[k]=p[0];im.data[k+1]=p[1];im.data[k+2]=p[2];im.data[k+3]=255}x.putImageData(im,0,0);return c}
// each: {n, t(tile), ro, me, bp, tr?, op?, base color, col(x,y)->rgb, h(x,y)->0..1}
const G=[
 {k:'wood',n:'خشب',t:1.5,ro:.65,me:0,bp:.6,col:(x,y)=>{const w=y+40*fbm(x,y,1,3,2);const g=.5+.5*Math.sin(w*.35+fbm(x,y,2)*6);return mix([112,70,38],[170,115,66],g*.8+fbm(x,y,5)*.2)},h:(x,y)=>.5+.5*Math.sin((y+40*fbm(x,y,1,3,2))*.35)},
 {k:'marble',n:'رخام',t:1,ro:.18,me:0,bp:.1,col:(x,y)=>{const v=Math.abs(Math.sin((x+y*.6)*.03+fbm(x,y,3,5,2)*8));return mix([60,62,70],[238,238,240],Math.pow(v,.35))},h:()=>.5},
 {k:'brick',n:'طوب',t:2,ro:.9,me:0,bp:1.4,col:(x,y)=>{const r=Math.floor(y/32),ox=(r%2)*32,bx=(x+ox)%64,by=y%32,m=bx<3||by<3;return m?[168,164,158]:mix([140,62,45],[180,95,70],fbm(x,y,r+7,3,8))},h:(x,y)=>{const r=Math.floor(y/32),bx=(x+(r%2)*32)%64,by=y%32;return(bx<3||by<3)?0:.7+.3*fbm(x,y,4,3,8)}},
 {k:'tiles',n:'بلاط',t:2,ro:.25,me:0,bp:.8,col:(x,y)=>{const gx=x%64<2||y%64<2;const id=Math.floor(x/64)+Math.floor(y/64)*4;return gx?[120,120,118]:mix([205,208,210],[225,228,230],rnd(id,1,3))},h:(x,y)=>(x%64<2||y%64<2)?0:1},
 {k:'concrete',n:'خرسانة',t:1.5,ro:.95,me:0,bp:1.2,col:(x,y)=>{const f=fbm(x,y,9,5,4);return mix([105,105,103],[165,165,160],f)},h:(x,y)=>fbm(x,y,9,5,8)},
 {k:'brushed',n:'معدن مخدوش',t:2,ro:.35,me:1,bp:.3,col:(x,y)=>{const f=vn(x,y*8,16,5)*.6+vn(x,y*30,64,6)*.4;return mix([150,153,158],[215,218,222],f)},h:(x,y)=>vn(x,y*30,64,6)},
 {k:'gold',n:'ذهب',t:2,ro:.3,me:.9,bp:.25,col:(x,y)=>{const f=vn(x,y*8,16,7)*.6+vn(x,y*30,64,8)*.4;return mix([170,125,40],[240,200,90],f)},h:(x,y)=>vn(x,y*30,64,8)},
 {k:'leather',n:'جلد',t:2,ro:.55,me:0,bp:1.6,col:(x,y)=>mix([70,40,26],[110,66,42],fbm(x,y,11,3,16)),h:(x,y)=>{const a=vn(x,y,24,12),b=vn(x,y,24,13);return Math.abs(a-b)}},
 {k:'fabric',n:'قماش',t:3,ro:.95,me:0,bp:1,col:(x,y)=>{const w=.5+.25*Math.sin(x*.8)+.25*Math.sin(y*.8);return mix([70,85,120],[130,150,190],w)},h:(x,y)=>.5+.25*Math.sin(x*.8)+.25*Math.sin(y*.8)},
 {k:'stone',n:'حجر',t:1,ro:.85,me:0,bp:1.8,col:(x,y)=>mix([88,84,78],[160,152,140],fbm(x,y,21,6,3)),h:(x,y)=>fbm(x,y,21,6,3)},
 {k:'rubber',n:'مطاط',t:2,ro:.95,me:0,bp:.5,col:(x,y)=>mix([30,30,32],[52,52,55],fbm(x,y,31,3,32)),h:(x,y)=>fbm(x,y,31,3,32)},
 {k:'plastic',n:'بلاستيك',t:1,ro:.25,me:0,bp:0,col:()=>[235,235,235],h:null},
 {k:'glass',n:'زجاج',t:1,ro:.05,me:0,bp:0,op:.3,col:()=>[190,225,240],h:null}
];
const cache={};
function tex(g){if(cache[g.k])return cache[g.k];const c=paint(g.col);const h=g.h?paint((x,y)=>{const v=Math.max(0,Math.min(1,g.h(x,y)))*255;return[v,v,v]}):null;return cache[g.k]={c,h}}
function mkT(cv,srgb){const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb&&THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;return t}
function meshesOf(o){const a=[];o.traverse(m=>{if(m.isMesh&&!m.userData.shadow&&!m.userData.marker&&m.geometry&&m.geometry.attributes.position)a.push(m)});return a}
function ok(o){return o&&!o.userData.light&&!o.userData.ch&&!o.userData.glb}
function boxUV(g){if(g.attributes.uv)return;const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n?Math.abs(n.getX(i)):0,ny=n?Math.abs(n.getY(i)):1,nz=n?Math.abs(n.getZ(i)):0;
  if(ny>=nx&&ny>=nz){uv[i*2]=x;uv[i*2+1]=z}else if(nx>=nz){uv[i*2]=z;uv[i*2+1]=y}else{uv[i*2]=x;uv[i*2+1]=y}}
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
function apply(o){const mt=o.userData.mt;if(!ok(o))return;
 meshesOf(o).forEach(m=>{const mat=m.material;if(!mat||Array.isArray(mat))return;
  if(!m.userData._o)m.userData._o={color:mat.color.getHex(),map:mat.map,bump:mat.bumpMap,bs:mat.bumpScale,ro:mat.roughness,me:mat.metalness,tr:mat.transparent,op:mat.opacity};
  let ev=0;try{ev=S.environment?1:0}catch(e){}const sig=JSON.stringify(mt)+(m.geometry.uuid)+ev;if(m.userData._ms===sig)return;
  const g=G.find(x=>x.k===mt.k);if(!g)return;boxUV(m.geometry);
  const T=tex(g);
  if(m.userData._mk!==mt.k||!m.userData._tm){m.userData._tm=T.c?mkT(T.c,true):null;m.userData._tb=T.h?mkT(T.h,false):null;m.userData._mk=mt.k}
  [m.userData._tm,m.userData._tb].forEach(t=>{if(t){t.repeat.set(mt.t,mt.t);t.center.set(.5,.5);t.rotation=mt.r*Math.PI/180;t.needsUpdate=true}});
  mat.map=m.userData._tm;mat.bumpMap=m.userData._tb;mat.bumpScale=mt.b*2;mat.roughness=mt.ro;let env=false;try{env=!!S.environment}catch(e){}mat.metalness=env?mt.me:mt.me*.4;
  mat.color.set(mt.c||'#ffffff');if(g.op){mat.transparent=true;mat.opacity=g.op}else{mat.transparent=m.userData._o.tr;mat.opacity=m.userData._o.op}
  mat.needsUpdate=true;m.userData._ms=sig})}
function reset(o){delete o.userData.mt;meshesOf(o).forEach(m=>{const s=m.userData._o,mat=m.material;if(s&&mat&&!Array.isArray(mat)){mat.color.setHex(s.color);mat.map=s.map;mat.bumpMap=s.bump;mat.bumpScale=s.bs;mat.roughness=s.ro;mat.metalness=s.me;mat.transparent=s.tr;mat.opacity=s.op;mat.needsUpdate=true}delete m.userData._ms;delete m.userData._tm;delete m.userData._tb;delete m.userData._mk})}
setInterval(()=>{try{items.forEach(o=>{if(o.userData.mt)apply(o)})}catch(e){}},500);
// panel
const pd=document.createElement('div');pd.id='mtp';
pd.style.cssText='display:none;position:fixed;top:120px;right:8px;z-index:7;background:#161b24ee;border:1px solid #2a3550;border-radius:10px;padding:8px;flex-direction:column;gap:5px;color:#dde;font-size:13px;width:225px;max-height:70vh;overflow-y:auto';
document.body.appendChild(pd);
let dr=null,cur=null;
const sw={};G.forEach(g=>{const c=document.createElement('canvas');c.width=c.height=44;c.getContext('2d').drawImage(tex(g).c,0,0,44,44);sw[g.k]=c});
function cfg(){const o=sel;if(!ok(o))return null;return o.userData.mt}
function setMt(p){const o=sel;if(!ok(o))return;const g=p.k?G.find(x=>x.k===p.k):null;
 if(g&&(!o.userData.mt||o.userData.mt.k!==p.k)){o.userData.mt={k:g.k,t:g.t,r:0,b:g.bp,ro:g.ro,me:g.me,c:'#ffffff'}}
 else if(o.userData.mt)Object.assign(o.userData.mt,p);apply(o);render()}
function render(){pd.innerHTML='';
 const h=document.createElement('div');h.textContent='⠿ اسحب من هنا';h.style.cssText='background:#2a3550;border-radius:6px;text-align:center;padding:6px;font-size:11px;color:#9ab;touch-action:none;cursor:grab';
 h.onpointerdown=e=>{const r=pd.getBoundingClientRect();dr={dx:e.clientX-r.left,dy:e.clientY-r.top};h.setPointerCapture&&h.setPointerCapture(e.pointerId)};
 h.onpointermove=e=>{if(!dr)return;pd.style.left=Math.max(0,e.clientX-dr.dx)+'px';pd.style.top=Math.max(0,e.clientY-dr.dy)+'px'};h.onpointerup=()=>{dr=null};pd.appendChild(h);
 const t=document.createElement('div');t.style.cssText='display:flex;justify-content:space-between;align-items:center';t.innerHTML='<b>🎨 الخامات</b>';const x=document.createElement('button');x.textContent='×';x.className='px';x.onclick=()=>pd.style.display='none';t.appendChild(x);pd.appendChild(t);
 if(!ok(sel)){const d=document.createElement('div');d.style.cssText='color:#9ab;font-size:12px';d.textContent='اختار مجسم الأول (مش شخصية ولا إضاءة).';pd.appendChild(d);return}
 const c=cfg();
 const gr=document.createElement('div');gr.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:4px';
 G.forEach(g=>{const b=document.createElement('button');b.style.cssText='padding:2px;display:flex;flex-direction:column;align-items:center;font-size:10px;'+(c&&c.k===g.k?'outline:2px solid #3d7bff':'');b.append(sw[g.k].cloneNode?(()=>{const q=document.createElement('canvas');q.width=q.height=44;q.getContext('2d').drawImage(sw[g.k],0,0);return q})():'',g.n);b.onclick=()=>setMt({k:g.k});gr.appendChild(b)});pd.appendChild(gr);
 if(!c)return;
 const sl=(lab,key,mn,mx,st)=>{const r=document.createElement('div');r.style.cssText='display:flex;align-items:center;gap:4px;justify-content:space-between';const l=document.createElement('span');l.textContent=lab;const i=document.createElement('input');i.type='range';i.min=mn;i.max=mx;i.step=st;i.value=c[key];i.style.width='130px';i.oninput=()=>{c[key]=+i.value;apply(sel)};r.append(l,i);pd.appendChild(r)};
 sl('تكرار','t',.25,8,.05);sl('دوران','r',0,360,1);sl('بروز','b',0,3,.05);sl('خشونة','ro',0,1,.01);sl('معدنية','me',0,1,.01);
 const r=document.createElement('div');r.style.cssText='display:flex;align-items:center;gap:6px;justify-content:space-between';const l=document.createElement('span');l.textContent='لون';const ci=document.createElement('input');ci.type='color';ci.value=c.c;ci.oninput=()=>{c.c=ci.value;apply(sel)};r.append(l,ci);pd.appendChild(r);
 const rb=document.createElement('button');rb.textContent='↩ رجوع للخامة الأصلية';rb.onclick=()=>{reset(sel);render()};pd.appendChild(rb)}
const b=document.createElement('button');b.id='mtopen';b.textContent='🎨 خامات';const dl=$('del');dl.parentNode.insertBefore(b,dl);
b.onclick=()=>{if(pd.style.display==='flex')pd.style.display='none';else{render();pd.style.display='flex'}};
const _s=select;select=function(o){_s(o);if(pd.style.display==='flex')render()};
// save / load
const _js=JSON.stringify;JSON.stringify=function(v,...a){if(v&&typeof v==='object'&&Array.isArray(v.items)&&v.kf!==undefined&&v.W!==undefined&&!v.MT){try{v.MT=items.filter(o=>!o.userData.glb).map(o=>o.userData.mt||0)}catch(e){}}return _js.call(this,v,...a)};
const _lr=window.loadRoom;window.loadRoom=function(d){_lr(d);if(d&&d.MT){let k=0;d.items.forEach((it,i)=>{if(it.pk||it.ck)return;const o=items[k++];const m=d.MT[i];if(o&&m&&ok(o))o.userData.mt=m});items.forEach(o=>{if(o.userData.mt)apply(o)})}};
window.mtApply=apply;window.mtSet=setMt;window.mtKinds=G.map(g=>g.k);
})();
