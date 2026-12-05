// ===== وضع "غرفة جاهزة": مقاس الغرفة + صور الأوجه الستة + إرشاد التصوير =====
// ملاحظة: الملف ده مش بيتحمّل من أي حاجة دلوقتي (فكرة «غرفة جاهزة» اتلغت). سايبه على الديسك من غير تحميل.
(function(){
if(typeof THREE==='undefined'||typeof buildRoom!=='function'||window.__roomMode)return;window.__roomMode=1;
const $=id=>document.getElementById(id);
const NUM='font-variant-numeric:tabular-nums';
const ACC='#38BDF8';
const nFaces=()=>{let n=0;for(let i=0;i<6;i++)if(window.faceUrl&&faceUrl[i])n++;return n};

// ---------- اللوحة ----------
const pd=document.createElement('div');pd.id='kk-room';
pd.style.cssText='display:none;position:fixed;left:8px;right:8px;top:60px;bottom:92px;z-index:8;background:#161b24f7;border:1px solid #2a3550;border-radius:12px;padding:10px;flex-direction:column;gap:9px;color:#dde;font-size:13px;overflow:auto;-webkit-overflow-scrolling:touch';
const hd=document.createElement('div');hd.style.cssText='display:flex;align-items:center;gap:8px';
const ti=document.createElement('b');ti.textContent='غرفة جاهزة';ti.style.cssText='font-size:14px';
const cnt=document.createElement('span');cnt.style.cssText='font-size:11px;color:#7fd;'+NUM;
const xx=document.createElement('button');xx.textContent='×';xx.style.cssText='margin-inline-start:auto;font-size:16px;padding:1px 10px';
xx.onclick=()=>pd.style.display='none';
hd.append(ti,cnt,xx);pd.appendChild(hd);

// ---------- مقاس الغرفة ----------
const s1=document.createElement('div');s1.style.cssText='display:flex;flex-direction:column;gap:5px;background:#1a2130;border:1px solid #26314a;border-radius:10px;padding:8px';
const t1=document.createElement('div');t1.style.cssText='font-size:12px;color:#9fc';t1.textContent='١) مقاس الغرفة الحقيقي (بالمتر)';
const dr=document.createElement('div');dr.style.cssText='display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px';
function dfield(lb,id,val){
 const c=document.createElement('label');c.style.cssText='display:flex;flex-direction:column;gap:3px;font-size:11px;color:#9ab';
 const i=document.createElement('input');i.type='number';i.id='kkr-'+id;i.inputMode='decimal';i.min=.5;i.max=40;i.step=.05;i.value=val;
 i.style.cssText='width:100%;padding:7px 6px;font-size:14px;background:#111722;border:1px solid #2a3550;border-radius:8px;color:#eef;'+NUM;
 c.append(document.createTextNode(lb),i);dr.appendChild(c);return i}
const iw=dfield('العرض','w',+$('W').value),il=dfield('الطول','l',+$('L').value),ih=dfield('الارتفاع','h',+$('H').value);
iw.value=$('W').value;il.value=$('L').value;ih.value=$('H').value;
const hint=document.createElement('div');hint.style.cssText='font-size:10.5px;color:#788';hint.textContent='قيس الحيطة بالمتر (٣.٥ = ٣ متر ونص). الأثاث والمقاسات كلها بالمتر.';
const ab=document.createElement('button');ab.textContent='طبّق المقاس';ab.style.cssText='padding:8px;font-size:12px;background:'+ACC+';color:#04202b;font-weight:700;border:none;border-radius:8px';
s1.append(t1,dr,hint,ab);pd.appendChild(s1);
const shapeW=document.createElement('div');shapeW.style.cssText='display:none;align-items:center;gap:8px;font-size:11px;color:#fbb';pd.appendChild(shapeW);

// ---------- صور الأوجه ----------
const s2=document.createElement('div');s2.style.cssText='display:flex;flex-direction:column;gap:6px';
const t2=document.createElement('div');t2.style.cssText='font-size:12px;color:#9fc';t2.textContent='٢) صور الأوجه الستة';
const gd=document.createElement('div');gd.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px';
s2.append(t2,gd);pd.appendChild(s2);
const slot=[];
for(let i=0;i<6;i++){
 const c=document.createElement('div');c.style.cssText='display:flex;flex-direction:column;gap:4px;background:#1d2533;border:1px solid #2a3550;border-radius:8px;padding:6px';
 const im=document.createElement('img');im.alt='';im.style.cssText='width:100%;height:58px;object-fit:cover;border-radius:6px;background:#111722;display:block';
 const lb=document.createElement('span');lb.style.cssText='font-size:11px;color:#cdd;display:flex;align-items:center;gap:4px';
 const dot=document.createElement('span');dot.style.cssText='width:6px;height:6px;border-radius:50%;background:#445;display:inline-block';
 const nm=document.createElement('span');nm.textContent=FACES[i][0];
 lb.append(dot,nm);
 const row=document.createElement('div');row.style.cssText='display:flex;gap:3px';
 const b1=document.createElement('button');b1.textContent='صورة';b1.style.cssText='flex:1;font-size:11px;padding:6px 2px;min-height:30px';
 const b2=document.createElement('button');b2.textContent='لف';b2.title='لف الصورة ٩٠ درجة';b2.style.cssText='font-size:11px;padding:6px 5px;min-height:30px';
 const b3=document.createElement('button');b3.textContent='مسح';b3.style.cssText='font-size:11px;padding:6px 5px;min-height:30px;color:#f88';
 row.append(b1,b2,b3);
 c.append(im,lb,row);gd.appendChild(c);
 slot.push({c,im,dot,b1,b2,b3});
 b1.onclick=()=>{const f=$('ff'+i);if(f)f.click()};
 b2.onclick=()=>rot90(i);
 b3.onclick=()=>clearFace(i);
 const fi=$('ff'+i);
 if(fi)fi.addEventListener('change',()=>{waitTex(i,0)});
}

// ---------- إرشاد التصوير ----------
const s3=document.createElement('div');s3.style.cssText='display:flex;flex-direction:column;gap:5px';
const gb=document.createElement('button');gb.style.cssText='display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:8px;background:#1a2130;border:1px solid #26314a;border-radius:8px;color:#9fc';
gb.innerHTML='<span>٣) إزاي تصوّر كل وش</span><span id="kkr-cv">‹</span>';
const gp=document.createElement('div');gp.style.cssText='display:none;flex-direction:column;gap:7px;font-size:11.5px;line-height:1.55;color:#cde;background:#141a26;border:1px solid #26314a;border-radius:10px;padding:9px';
gb.onclick=()=>{const on=gp.style.display!=='flex';gp.style.display=on?'flex':'none';gb.querySelector('span:last-child').textContent=on?'⌄':'‹'};
s3.append(gb,gp);pd.appendChild(s3);
function gsec(t,lines){
 const d=document.createElement('div');d.style.cssText='display:flex;flex-direction:column;gap:2px';
 const b=document.createElement('b');b.textContent=t;b.style.cssText='font-size:11.5px;color:#8fd';
 d.appendChild(b);lines.forEach(l=>{const p=document.createElement('div');p.style.cssText='display:flex;gap:5px';p.innerHTML='<span style="color:#4b6">•</span><span>'+l+'</span>';d.appendChild(p)});
 gp.appendChild(d);
}
gsec('قبل ما تبدأ',[
 'نوّر الغرفة كلها (النجفة واللمبات كلها) وقفل الفلاش.',
 'امسح كاميرا الموبايل، وخلي التصوير بالعرض (أفقي) مش بالطول.',
 'شيل أي حاجة على الحيطة مش عايزها تظهر، أو سيبها لو هتفضل في الغرفة.',
 'متغيّرش مكانك بين الأوشة الأربعة: قف في نص الغرفة، ودور حوالين نفسك. كده الأركان تطلع مظبوطة.'
]);
gsec('الحيطة الأمامية والخلفية',[
 'قف على الحيطة المقابلة، على بعد يساوي طول الغرفة تقريباً.',
 'خلي الكاميرا على ارتفاع نص الحيطة (حوالي ١.٢ متر).',
 'خلي الحيطة تملأ الكادر من غير ما تميل الموبايل لفوق أو لتحت.',
 'لو الحيطة أطول من الكادر، ابعد خطوتين وخلي شوية سقف وأرضية يبانوا.'
]);
gsec('الحيطة اليمين والشمال',[
 'قف في نص الغرفة، ولف نفسك ٩٠ درجة ناحية الحيطة.',
 'ابعد لحد ما الحيطة تملأ العرض، وخلي الموبايل موازي للحيطة تماماً (متقفّش من ركن).',
 'لو فيها شباك أو باب، صوّرها كاملة في الكادر.'
]);
gsec('الأرضية',[
 'قف على حرف الغرفة، وميّل الموبايل لتحت حوالي ٤٥ درجة.',
 'رجّع رجلك لورا وخليها بره الكادر، وخلي ظلك ما يبانش على الأرض.'
]);
gsec('السقف',[
 'قف في نص الغرفة، وميّل الموبايل لفوق حوالي ٦٠ درجة.',
 'لو النجفة في النص، خليها في الكادر عشان تعرف مكانها.'
]);
gsec('نصايح سريعة',[
 'كل الصور من نفس الارتفاع = الحيطة تطلع مستوية على المكعب.',
 'صور كل وش وأنت واقف عدل، من غير ما تلف الموبايل (portrait) وأنت بتصوّر حيطة أفقية.',
 'لو صورة طلعت مايلة، اضغط «لف» جوه الخانة بتاعتها أو استخدم «قص» في محرر الفيسات.'
]);

// ---------- أزرار أسفل ----------
const ft=document.createElement('div');ft.style.cssText='display:flex;gap:6px;margin-top:2px';
const fb=document.createElement('button');fb.textContent='حط أثاث';fb.style.cssText='flex:1;padding:9px;font-size:12px;border-radius:8px';
const cb=document.createElement('button');cb.textContent='امسح الصور';cb.style.cssText='flex:1;padding:9px;font-size:12px;border-radius:8px;color:#f99';
ft.append(fb,cb);pd.appendChild(ft);
document.body.appendChild(pd);

// ---------- المنطق ----------
function refresh(){
 const n=nFaces();cnt.textContent=n+'/6 أوجه';
 for(let i=0;i<6;i++){
  const s=slot[i],u=window.faceUrl&&faceUrl[i];
  if(u){if(s.im.getAttribute('src')!==u)s.im.src=u;s.dot.style.background=ACC;s.im.style.opacity=1}
  else{s.im.removeAttribute('src');s.dot.style.background='#445'}
 }
 const shp=$('rshp');
 if(shp&&shp.value!=='box'){shapeW.style.display='flex';shapeW.innerHTML='<span>الشكل الحالي مش مكعب، والمقاسات والصور بتشتغل على المكعب.</span>';const b=document.createElement('button');b.textContent='خليها مكعب';b.style.cssText='padding:6px 9px;font-size:11px';b.onclick=()=>{shp.value='box';shp.dispatchEvent(new Event('change'));refresh()};shapeW.appendChild(b)}
 else shapeW.style.display='none';
}
function faceAspect(i){
 const m=faceMesh&&faceMesh[i];if(!m)return 1;
 const g=m.geometry&&m.geometry.parameters;
 if(g&&g.width&&g.height)return g.width/g.height;
 return 1;
}
function fit(i){
 const t=faceTex&&faceTex[i],im=t&&t.image;if(!im||!im.width)return false;
 const fa=faceAspect(i),pa=im.width/im.height;if(!fa||!pa)return false;
 const zx=Math.max(1,pa/fa),zy=Math.max(1,fa/pa);
 adj[i].zx=zx;adj[i].zy=zy;adj[i].ox=0;adj[i].oy=0;applyAdj(i);
 return true;
}
function waitTex(i,n){
 n=n||0;
 const t=faceTex&&faceTex[i];
 if(t&&t.image&&t.image.width){fit(i);refresh();return}
 if(n>40){refresh();return}
 setTimeout(()=>waitTex(i,n+1),60);
}
function rot90(i){
 const u=window.faceUrl&&faceUrl[i];if(!u)return;
 const im=new Image();
 im.onload=()=>{
  const c=document.createElement('canvas');c.width=im.height;c.height=im.width;
  const x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.rotate(Math.PI/2);x.drawImage(im,-im.width/2,-im.height/2);
  const url=c.toDataURL('image/jpeg',.88);
  setFace(i,url);waitTex(i,0);
 };
 im.src=u;
}
function clearFace(i){
 faceTex[i]=null;faceUrl[i]=null;
 if(faceMesh[i])faceMesh[i].material=mat(i);
 refresh();
}
function applyDims(){
 const cl=(v,d)=>Math.min(40,Math.max(.5,isFinite(+v)&&+v>0?+v:d));
 const w=cl(iw.value,4),l=cl(il.value,5),h=cl(ih.value,2.8);
 iw.value=w;il.value=l;ih.value=h;
 $('W').value=w;$('L').value=l;$('H').value=h;
 buildRoom();applyLight();
 for(let i=0;i<6;i++)if(window.faceUrl&&faceUrl[i])setFace(i,faceUrl[i]);
 setTimeout(()=>{for(let i=0;i<6;i++)if(window.faceUrl&&faceUrl[i])waitTex(i,0)},300);
}
ab.onclick=applyDims;
[iw,il,ih].forEach(el=>el.addEventListener('change',applyDims));
cb.onclick=()=>{for(let i=0;i<6;i++)clearFace(i)};
fb.onclick=()=>{
 pd.style.display='none';
 const d=document.querySelectorAll('#ku-dock button');
 if(d[0])d[0].click();
 setTimeout(()=>{const b=[...document.querySelectorAll('#ku-grid>button')].find(x=>{const l=x.querySelector('.kl');return l&&/^(إضافة|Add)$/.test(l.textContent.trim())});if(b)b.click()},450);
};

// ---------- زرار الفتح ----------
const bt=document.createElement('button');bt.textContent='غرفة جاهزة';
bt.style.cssText='font-weight:700';
const ref=$('cpadd');
if(ref&&ref.parentNode&&ref.parentNode.parentNode)ref.parentNode.parentNode.insertBefore(bt,ref.parentNode);
else{const dl=$('del');if(dl&&dl.parentNode)dl.parentNode.insertBefore(bt,dl);else document.body.appendChild(bt)}
bt.onclick=()=>{iw.value=$('W').value;il.value=$('L').value;ih.value=$('H').value;refresh();pd.style.display='flex'};

window.roomApi={open:()=>bt.click(),refresh,fit,waitTex,applyDims,rot90,clearFace,get count(){return nFaces()},pd};
})();
