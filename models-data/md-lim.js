// ===== أداء وإضاءة: حد المصابيح، ظل الكشاف =====
(function(){
"use strict";
const $=id=>document.getElementById(id);
const mem=navigator.deviceMemory||0,cores=navigator.hardwareConcurrency||4,mob=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&innerWidth<1000);
const det=(mob&&((mem&&mem<=6)||cores<=6))?'weak':(mob?'mid':'strong');
let info;const LM={tier:'auto',cap:0,sh:1};
window.LM=LM;
const tier=()=>LM.tier==='auto'?det:LM.tier;
const capOf=()=>LM.cap||({weak:4,mid:8,strong:16}[tier()]||8);
const spN=()=>({weak:1,mid:2,strong:3}[tier()]||1);
const shSize=()=>({weak:512,mid:1024,strong:2048}[tier()]||1024);
let over=0;
function enforce(){try{const L=items.filter(o=>o.userData.light&&o.userData.pl),cap=capOf();over=Math.max(0,L.length-cap);let sp=0;
 L.forEach((o,i)=>{const pl=o.userData.pl,on=i<cap;if(pl.visible!==on)pl.visible=on;
  if(pl.isSpotLight){const want=!!(LM.sh&&on&&sp<spN());if(want)sp++;
   if(want){const sh=pl.shadow,sz=shSize();if(sh.mapSize.x!==sz){sh.mapSize.set(sz,sz);if(sh.map){sh.map.dispose();sh.map=null}}sh.bias=-.0005;sh.normalBias=.02;sh.camera.near=.2}
   if(pl.castShadow!==want){pl.castShadow=want;S.traverse(m=>{if(m.material&&!Array.isArray(m.material))m.material.needsUpdate=true})}}
  else if(pl.castShadow){pl.castShadow=false}});
 if(info)upd()}catch(e){}}
setInterval(enforce,400);
// ---------- بانل ----------
const pd=document.createElement('div');pd.id='lmp';
pd.style.cssText='display:none;position:fixed;top:150px;right:12px;z-index:8;background:#161b24ee;border:1px solid #2a3550;border-radius:10px;padding:8px;flex-direction:column;gap:5px;color:#dde;font-size:13px;width:240px;max-height:70vh;overflow-y:auto';
document.body.appendChild(pd);let dr=null;
const B=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;b.style.cssText='min-height:38px;flex:1 1 60px';return b};
const row=(...a)=>{const r=document.createElement('div');r.style.cssText='display:flex;gap:4px;flex-wrap:wrap;align-items:center';a.forEach(x=>r.appendChild(x));return r};
const lab=t=>{const d=document.createElement('div');d.textContent=t;d.style.cssText='font-size:11px;color:#9ab';return d};
window.lmPanel={add:null};
function upd(){if(!info)return;info.textContent='الجهاز: '+({weak:'خفيف',mid:'متوسط',strong:'قوي'}[det])+' (تقدير) · المستخدم: '+({weak:'خفيف',mid:'متوسط',strong:'قوي'}[tier()])+' · حد المصابيح '+capOf()+(over?' · '+over+' مصباح مطفي فوق الحد':'')}
function build(){pd.innerHTML='';
 const h=document.createElement('div');h.textContent='⠿ اسحب من هنا';h.style.cssText='background:#2a3550;border-radius:6px;text-align:center;padding:6px;font-size:11px;color:#9ab;touch-action:none;cursor:grab';
 h.onpointerdown=e=>{const r=pd.getBoundingClientRect();dr={dx:e.clientX-r.left,dy:e.clientY-r.top};h.setPointerCapture&&h.setPointerCapture(e.pointerId)};
 h.onpointermove=e=>{if(!dr)return;pd.style.left=Math.max(0,e.clientX-dr.dx)+'px';pd.style.top=Math.max(0,e.clientY-dr.dy)+'px';pd.style.right='auto'};h.onpointerup=()=>{dr=null};pd.appendChild(h);
 const t=document.createElement('div');t.style.cssText='display:flex;justify-content:space-between';t.innerHTML='<b>⚙ أداء وإضاءة</b>';const x=B('×',()=>pd.style.display='none');x.style.flex='none';x.style.minHeight='0';t.appendChild(x);pd.appendChild(t);
 pd.appendChild(lab('مستوى الأداء (بيحدد حد المصابيح وجودة الظل). تلقائي بيقدّر من الجهاز'));
 const ts=['auto','weak','mid','strong'],tn={auto:'تلقائي',weak:'خفيف',mid:'متوسط',strong:'قوي'},tb=ts.map(k=>{const b=B(tn[k],()=>{LM.tier=k;build();enforce()});b.style.background=LM.tier===k?'#2b6a3a':'';return b});pd.appendChild(row(...tb));
 pd.appendChild(lab('أقصى عدد مصابيح شغالة (الباقي بيتطفي بالترتيب، مش بيتمسح)'));
 const sl=document.createElement('input');sl.type='range';sl.min='1';sl.max='24';sl.value=capOf();sl.style.cssText='flex:1;padding:0';const sv=document.createElement('span');sv.textContent=capOf();
 sl.oninput=()=>{LM.cap=+sl.value;sv.textContent=sl.value;enforce()};pd.appendChild(row(sl,sv,B('تلقائي',()=>{LM.cap=0;build();enforce()})));
 pd.appendChild(lab('ظل الكشاف (أول '+spN()+' كشاف بس بيعملوا ظل في المستوى ده)'));
 const sb=B(LM.sh?'✅ الظل شغال':'⬜ الظل مقفول',()=>{LM.sh=LM.sh?0:1;build();enforce()});pd.appendChild(row(sb));
 if(window.lmPanel.add)window.lmPanel.add(pd,{B,row,lab});
 info=document.createElement('div');info.style.cssText='font-size:11px;color:#9ab';pd.appendChild(info);upd()}
const dl=$('del'),ob=document.createElement('button');ob.textContent='⚙ أداء';dl.parentNode.insertBefore(ob,dl);
ob.onclick=()=>{if(pd.style.display==='flex')pd.style.display='none';else{build();pd.style.display='flex'}};
window.lmBuild=()=>{if(pd.style.display==='flex')build()};
const _js=JSON.stringify;JSON.stringify=function(v,...a){if(v&&typeof v==='object'&&Array.isArray(v.items)&&v.W!==undefined&&!v.LM){try{v.LM={tier:LM.tier,cap:LM.cap,sh:LM.sh,gi:LM.gi,gq:LM.gq}}catch(e){}}return _js.call(this,v,...a)};
const _lr=window.loadRoom;window.loadRoom=function(d){const r=_lr(d);if(d&&d.LM&&!window.__opsClone){Object.assign(LM,d.LM);if(window.lmOnLoad)lmOnLoad();setTimeout(enforce,100)}return r};
window.lmEnforce=enforce;window.lmInfo=()=>({det,tier:tier(),cap:capOf(),over,spN:spN()});
})();
;(function(){const s=document.createElement("script");s.src="models-data/md-ak.js";document.body.appendChild(s)})();
