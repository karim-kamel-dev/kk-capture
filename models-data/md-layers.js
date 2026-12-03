// ===== نظام الطبقات =====
(function(){
"use strict";
const LY=[{n:'طبقة 1',v:1,l:0}];let act=0;
const $=id=>document.getElementById(id);
const ly=o=>o.userData.ly|0;
function apply(){items.forEach(o=>{const L=LY[ly(o)]||LY[0];o.visible=!!L.v});if(sel&&!sel.visible)select(null)}
function assignNew(){items.forEach(o=>{if(o.userData.ly===undefined){o.userData.ly=act;const L=LY[act];if(L&&!L.v)o.visible=false}})}
setInterval(assignNew,400);
const pd=document.createElement('div');pd.id='lyp';
pd.style.cssText='display:none;position:fixed;top:120px;right:240px;z-index:7;background:#161b24ee;border:1px solid #2a3550;border-radius:10px;padding:8px;flex-direction:column;gap:5px;color:#dde;font-size:13px;width:215px;max-height:60vh;overflow-y:auto';
document.body.appendChild(pd);
let dr=null;
function render(){pd.innerHTML='';
 const h=document.createElement('div');h.textContent='⠿ اسحب من هنا';h.style.cssText='background:#2a3550;border-radius:6px;text-align:center;padding:6px;font-size:11px;color:#9ab;touch-action:none;cursor:grab';
 h.onpointerdown=e=>{const r=pd.getBoundingClientRect();dr={dx:e.clientX-r.left,dy:e.clientY-r.top};h.setPointerCapture&&h.setPointerCapture(e.pointerId)};
 h.onpointermove=e=>{if(!dr)return;pd.style.left=Math.max(0,e.clientX-dr.dx)+'px';pd.style.top=Math.max(0,e.clientY-dr.dy)+'px';pd.style.right='auto'};
 h.onpointerup=()=>{dr=null};pd.appendChild(h);
 const t=document.createElement('div');t.style.cssText='display:flex;justify-content:space-between;align-items:center';t.innerHTML='<b>🗂 الطبقات</b>';const x=document.createElement('button');x.textContent='×';x.className='px';x.onclick=()=>pd.style.display='none';t.appendChild(x);pd.appendChild(t);
 LY.forEach((L,i)=>{const r=document.createElement('div');r.style.cssText='display:flex;gap:3px;align-items:center;padding:2px;border-radius:6px;'+(i===act?'background:#2b4a8a':'');
  const cnt=items.filter(o=>ly(o)===i).length;
  const nm=document.createElement('button');nm.textContent=L.n+' ('+cnt+')';nm.style.cssText='flex:1;text-align:right;overflow:hidden;white-space:nowrap;text-overflow:ellipsis';nm.title='اضغط: طبقة نشطة (الإضافات الجديدة تنزل فيها). ضغطة مطولة: تسمية';
  nm.onclick=()=>{act=i;render()};
  let tm;nm.onpointerdown=()=>{tm=setTimeout(()=>{const s=prompt('اسم الطبقة',L.n);if(s){L.n=s.slice(0,20);render()}},700)};nm.onpointerup=nm.onpointerleave=()=>clearTimeout(tm);
  const ey=document.createElement('button');ey.textContent=L.v?'👁':'🚫';ey.onclick=()=>{L.v=L.v?0:1;apply();render()};
  const lk=document.createElement('button');lk.textContent=L.l?'🔒':'🔓';lk.onclick=()=>{L.l=L.l?0:1;if(L.l&&sel&&ly(sel)===i)select(null);render()};
  r.append(nm,ey,lk);pd.appendChild(r)});
 const mk=(txt,fn)=>{const b=document.createElement('button');b.textContent=txt;b.onclick=fn;pd.appendChild(b);return b};
 mk('＋ طبقة جديدة',()=>{if(LY.length>=12)return;LY.push({n:'طبقة '+(LY.length+1),v:1,l:0});act=LY.length-1;render()});
 mk('⬅ انقل المختار للطبقة النشطة',()=>{if(sel){sel.userData.ly=act;if(!LY[act].v)select(null);apply();render()}});
 mk('🗑 احذف الطبقة النشطة',()=>{if(LY.length<2)return;const k=act;items.forEach(o=>{if(ly(o)===k)o.userData.ly=0;else if(ly(o)>k)o.userData.ly=ly(o)-1});LY.splice(k,1);act=0;apply();render()});
 const hint=document.createElement('div');hint.style.cssText='font-size:11px;color:#9ab';hint.textContent='الطبقة المقفولة مبتتحددش. الطبقة المخفية مبتظهرش.';pd.appendChild(hint)}
// lock: block selecting items of locked layers
const _s=select;select=function(o){if(o&&(LY[ly(o)]||{}).l)return;_s(o)};
// toolbar button
const b=document.createElement('button');b.id='lyopen';b.textContent='🗂 طبقات';const dl=$('del');dl.parentNode.insertBefore(b,dl);
b.onclick=()=>{if(pd.style.display==='flex'){pd.style.display='none'}else{render();pd.style.display='flex'}};
// save: add LY block to the room json (items order = non-glb items)
const _js=JSON.stringify;JSON.stringify=function(v,...a){if(v&&typeof v==='object'&&Array.isArray(v.items)&&v.kf!==undefined&&v.W!==undefined&&!v.LY){try{v.LY={l:LY.map(L=>[L.n,L.v,L.l]),a:items.filter(o=>!o.userData.glb).map(o=>ly(o))}}catch(e){}}return _js.call(this,v,...a)};
// load
const _lr=window.loadRoom;window.loadRoom=function(d){_lr(d);if(d&&d.LY){LY.length=0;d.LY.l.forEach(x=>LY.push({n:x[0],v:x[1],l:x[2]}));act=0;let k=0;d.items.forEach((it,i)=>{if(it.pk||it.ck)return;const o=items[k++];if(o)o.userData.ly=Math.min(d.LY.a[i]|0,LY.length-1)});apply();if(pd.style.display==='flex')render()}};
window.lyDump=()=>({LY,act});window.lyApply=apply;
})();
;(function(){const s=document.createElement("script");s.src="models-data/md-mat.js";document.body.appendChild(s)})();
