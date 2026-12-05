// 🧍 كراكتر كاستم — بيز ميش واحد ناعم بيتشكّل بالسلايدرز (ستايل الريفرانس). محلي
(function(){
"use strict";
if(window.ccApi)return;window.__cc=1;
const $=id=>document.getElementById(id);
const P={h:1.00,sh:1.00,ch:1.00,be:1.00,wa:1.00,hi:1.00,al:1.00,at:1.00,ll:1.00,lt:1.00,hd:1.00,mu:1.00};
const SEG=32;
let mesh=null,grp=null;
const HEAD={cy:0,R:0.1};

const g=(t,c,w)=>{const d=(t-c)/w;return Math.exp(-d*d)};
const sg=t=>t<=0?0:(t>=1?1:t*t*(3-2*t));
const KEY=[[0,0.030],[0.05,0.062],[0.13,0.090],[0.24,0.093],[0.42,0.078],[0.62,0.100],[0.83,0.114],[1.00,0.118]];
function keyR(t){
  const K=KEY;
  let i=1; while(i<K.length-1 && t>K[i][0]) i++;
  const a=K[i-1], b=K[i];
  const u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));
  const p0=K[Math.max(0,i-2)][1], p1=a[1], p2=b[1], p3=K[Math.min(K.length-1,i+1)][1];
  return 0.5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u);
}

function ring(out,y,rx,rz,cz){
  const s=out.length/3;
  for(let i=0;i<SEG;i++){const a=i/SEG*Math.PI*2;out.push(Math.cos(a)*rx,y,Math.sin(a)*rz+(cz||0))}
  return s;
}
function bridge(idx,prev,cur){
  for(let i=0;i<SEG;i++){const a=prev+i,b=prev+(i+1)%SEG,c=cur+i,d=cur+(i+1)%SEG;idx.push(a,c,b,b,c,d)}
}
// طرف مقفول بناعومة (نصف كورة)
function cap(out,idx,centerRing,yEdge,r,sign){
  const steps=3,rs=[];
  for(let k=1;k<=steps;k++){
    const th=(k/steps)*(Math.PI/2);
    rs.push(ring(out,yEdge+sign*r*Math.sin(th),r*Math.cos(th),r*Math.cos(th),0));
  }
  let prev=centerRing;
  for(const s of rs){bridge(idx,prev,s);prev=s}
  const p=out.length/3;out.push(0,yEdge+sign*r,0);
  const last=rs[rs.length-1];
  for(let i=0;i<SEG;i++){
    if(sign>0)idx.push(last+i,p,last+(i+1)%SEG);else idx.push(last+(i+1)%SEG,p,last+i);
  }
}
// طرف مقفول بنقطة واحدة (بسيط)
function capFlat(out,idx,centerRing,yTop,r){
  const p=out.length/3;out.push(0,yTop,0);
  for(let i=0;i<SEG;i++)idx.push(centerRing+i,p,centerRing+(i+1)%SEG);
}

// جزء واحد: بروفايل (y,r) من تحت لفوق مع أطراف ناعمة
function part(out,idx,prof,opt){
  opt=opt||{};
  const rs=prof.map(p=>ring(out,p[0],p[1]*(opt.rx||1),p[1]*(opt.rz||1),p[2]||0));
  for(let k=1;k<rs.length;k++)bridge(idx,rs[k-1],rs[k]);
  // أطراف
  const r0=prof[0][1], r1=prof[prof.length-1][1];
  if(opt.capBot!==false) cap(out,idx,rs[0],prof[0][0],r0*(opt.rx||1),-1);
  if(opt.capTop!==false) cap(out,idx,rs[rs.length-1],prof[prof.length-1][0],r1*(opt.rx||1),1);
  return rs;
}

// ---------- الجسم ----------
function buildBody(){
  const out=[],idx=[];
  const H=1.75*P.h;
  const legLen=0.44*H*P.ll;
  const ankleY=0.045*H, kneeY=ankleY+legLen*0.48, hipY=ankleY+legLen;
  const neckY=hipY+0.33*H, headR=0.066*H*P.hd, headCY=neckY+0.045*H+headR*0.85;
  const torsoBot=hipY-0.085*H;
  HEAD.cy=headCY;HEAD.R=headR;
  const shY=neckY-0.045*H;

  // ---- التورس: من الورك للرقبة ----
  let shRx=0.13, hipRx=0.11;
  {
    const N=30,prof=[];
    for(let k=0;k<N;k++){
      const t=k/(N-1), y=torsoBot+(shY-torsoBot)*t;
      const wHi=g(t,0.05,0.18),wWa=g(t,0.34,0.16),wCh=g(t,0.62,0.18),wSh=g(t,0.95,0.12);
      const be=g(t,0.26,0.22);
      let rx=keyR(t)*H;
      rx*=1+(P.hi-1)*wHi*0.45+(P.wa-1)*wWa*0.40+(P.ch-1)*wCh*0.45+(P.sh-1)*wSh*0.55+(P.be-1)*be*0.50+(P.mu-1)*wCh*0.25;
      let rz=rx*(0.62+(P.be-1)*be*0.45+(P.ch-1)*wCh*0.38);
      // صدر لقدام وضهر مفلطح
      const chestZ=0.020*P.ch*g(t,0.74,0.14), backZ=-0.008*g(t,0.70,0.18);
      const cz=(P.be-1)*0.055*be+chestZ+backZ;
      // حوض مدوّر
      rx*=1+0.10*g(t,0.04,0.10);
      prof.push([y,rx,cz]);
    }
    const rs=prof.map(p=>ring(out,p[0],p[1],p[1]*(0.60+(P.be-1)*0.0),p[2]));
    for(let k=1;k<rs.length;k++)bridge(idx,rs[k-1],rs[k]);
    cap(out,idx,rs[0],prof[0][0],prof[0][1],-1);
    cap(out,idx,rs[rs.length-1],prof[prof.length-1][0],prof[prof.length-1][1],1);
    shRx=prof[Math.floor(N*0.93)][1]; hipRx=prof[Math.floor(N*0.06)][1];
  }
  // ---- الرقبة ----
  {
    const r=0.040*H*P.sh*0.95, prof=[];
    for(let k=0;k<=4;k++)prof.push([shY-0.010*H+(neckY+0.030*H-shY+0.010*H)*(k/4), r*(1.05-0.10*(k/4))]);
    part(out,idx,prof,{rx:1,rz:0.9});
  }
  // ---- الراس: كورة ناعمة من غير ملامح (زي الريفرانس) ----
  {
    const headRY=headR*1.14;
    const rings=26,prof=[];
    for(let k=0;k<rings;k++){
      const a=Math.PI*(k/(rings-1));
      const y=headCY-headRY*Math.cos(a), r=Math.sin(a)*headR;
      prof.push([y,Math.max(0.0008,r)]);
    }
    const rs=prof.map(p=>ring(out,p[0],p[1]*0.90,p[1]*1.00,0));
    for(let k=1;k<rs.length;k++)bridge(idx,rs[k-1],rs[k]);
    const pT=out.length/3;out.push(0,prof[prof.length-1][0],0);
    for(let i=0;i<SEG;i++)idx.push(rs[rs.length-1]+i,pT,rs[rs.length-1]+(i+1)%SEG);
    const pB=out.length/3;out.push(0,prof[0][0],0);
    for(let i=0;i<SEG;i++)idx.push(rs[0]+(i+1)%SEG,pB,rs[0]+i);
  }
  // ---- الدراعات: كبسولة ناعمة بخطوط خفيفة عند الكوع والرسغ ----
  for(const s of [-1,1]){
    const shoulderX=(shRx*0.92+0.010*H)*s;
    const topY=shY+0.045*H, len=0.44*H*P.al, botY=topY-len-0.045*H;
    const baseR=0.030*H*P.at*(1+(P.mu-1)*0.35);
    const N=18,prof=[];
    for(let k=0;k<N;k++){
      const t=k/(N-1);
      let r=baseR*(1.00-0.24*t+(P.mu-1)*0.30*g(t,0.25,0.22));
      r*=1+0.35*g(t,1.0,0.10);
      r*=1-0.18*g(t,0.52,0.055)-0.14*g(t,0.96,0.04); // كوع + رسغ
      prof.push([botY+len*t,r]);
    }
    const vStart=out.length/3;
    const rs=prof.map(p=>ring(out,p[0],p[1],p[1],0));
    for(let k=1;k<rs.length;k++)bridge(idx,rs[k-1],rs[k]);
    cap(out,idx,rs[0],prof[0][0],prof[0][1],-1);
    cap(out,idx,rs[rs.length-1],prof[prof.length-1][0],prof[prof.length-1][1],1);
    for(let v=vStart*3;v<out.length;v+=3){out[v]+=shoulderX}
  }
  // ---- الكفوف: بيضاوي مفلطح ----
  for(const s of [-1,1]){
    const shoulderX=(shRx*0.92+0.010*H)*s;
    const botY=shY-0.44*H*P.al;
    const cy=botY-0.022*H, rx=0.024*H*P.at, ry=0.040*H, rz=0.016*H*P.at;
    const vStart=out.length/3;
    const rings=12,rs=[];
    for(let k=0;k<rings;k++){
      const a=Math.PI*(k/(rings-1));
      const y=cy-ry*Math.cos(a), rr=Math.sin(a);
      rs.push(ring(out,y,Math.max(0.0008,rr*rx),Math.max(0.0008,rr*rz),0));
    }
    for(let k=1;k<rs.length;k++)bridge(idx,rs[k-1],rs[k]);
    const pT=out.length/3;out.push(0,cy+ry,0);
    for(let i=0;i<SEG;i++)idx.push(rs[rs.length-1]+i,pT,rs[rs.length-1]+(i+1)%SEG);
    const pB=out.length/3;out.push(0,cy-ry,0);
    for(let i=0;i<SEG;i++)idx.push(rs[0]+(i+1)%SEG,pB,rs[0]+i);
    for(let v=vStart*3;v<out.length;v+=3)out[v]+=shoulderX;
  }
  // ---- الرجلين ----
  for(const s of [-1,1]){
    const hipX=(0.068*H)*s;
    const topY=hipY+0.02*H, botY=ankleY+0.010*H;
    const baseR=0.046*H*P.lt*(1+(P.mu-1)*0.20);
    const N=20,prof=[];
    for(let k=0;k<N;k++){
      const t=k/(N-1);
      let r=baseR*(0.92-0.42*t+0.20*g(t,0.80,0.13));
      r*=1+0.16*g(t,0.70,0.15); // بطّة السمانة
      r*=1+(P.mu-1)*0.22*g(t,0.15,0.25);
      r*=1-0.17*g(t,0.50,0.055)-0.13*g(t,0.96,0.04); // ركبة + كاحل
      prof.push([botY+(topY-botY)*t,r]);
    }
    const vStart=out.length/3;
    const rs=prof.map(p=>ring(out,p[0],p[1],p[1]*0.95,0));
    for(let k=1;k<rs.length;k++)bridge(idx,rs[k-1],rs[k]);
    cap(out,idx,rs[0],prof[0][0],prof[0][1],-1);
    cap(out,idx,rs[rs.length-1],prof[prof.length-1][0],prof[prof.length-1][1],1);
    for(let v=vStart*3;v<out.length;v+=3)out[v]+=hipX;
  }
  // ---- القدمان ----
  for(const s of [-1,1]){
    const hipX=(0.068*H)*s;
    const rx=0.030*H, ry=0.021*H, rz=0.092*H;
    const cy=0.021*H, cz=0.034*H;
    const vStart=out.length/3, rings=14, rs=[];
    for(let k=0;k<rings;k++){
      const a=Math.PI*(k/(rings-1));
      const y=cy-ry*Math.cos(a), rr=Math.sin(a);
      rs.push(ring(out,y,Math.max(0.0008,rr*rx),Math.max(0.0008,rr*rz),cz));
    }
    for(let k=1;k<rs.length;k++)bridge(idx,rs[k-1],rs[k]);
    const pT=out.length/3;out.push(0,cy+ry,cz);
    for(let i=0;i<SEG;i++)idx.push(rs[rs.length-1]+i,pT,rs[rs.length-1]+(i+1)%SEG);
    const pB=out.length/3;out.push(0,cy-ry,cz);
    for(let i=0;i<SEG;i++)idx.push(rs[0]+(i+1)%SEG,pB,rs[0]+i);
    for(let v=vStart*3;v<out.length;v+=3){
      out[v]+=hipX;
      if(out[v+1]<0.004)out[v+1]=0.004;
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(out,3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  geo.userData.verts=out.length/3;
  return geo;
}

function makeMat(){return new THREE.MeshStandardMaterial({color:0xe4dccd,roughness:.92,metalness:0,flatShading:false})}
function build(){
  const geo=buildBody();
  if(!mesh){
    mesh=new THREE.Mesh(geo,makeMat());
    mesh.castShadow=true;mesh.receiveShadow=true;
    mesh.userData.cc=1;mesh.name='كراكتر كاستم';
    grp=new THREE.Group();grp.add(mesh);grp.position.set(0,0,0);
    if(typeof S!=='undefined'&&S)S.add(grp);
  }else{mesh.geometry.dispose();mesh.geometry=geo}
  return mesh;
}
function open(){build();buildUI();pd.style.display='block'}
let pd=null;
const BODY=[['h','الطول',0.85,1.15],['sh','عرض الكتفين',0.75,1.35],['ch','الصدر',0.75,1.4],['be','الكرش',0.6,1.8],['wa','الوسط',0.6,1.45],['hi','الورك',0.7,1.5],['al','طول الدراع',0.8,1.2],['at','تخانة الدراع',0.7,1.6],['ll','طول الرجل',0.85,1.15],['lt','تخانة الرجل',0.7,1.6],['hd','حجم الراس',0.8,1.3],['mu','العضلات',0.7,1.6]];
const PRESETS=[['رجّع','neutral'],['نحيف','thin'],['بدين','fat'],['عضلي','mus'],['طفل','child']];
function rowHTML([k,n,a,b]){return `<div style="display:block;width:100%;margin:6px 0"><div style="display:block;width:100%;overflow:hidden"><span style="float:right;display:inline-block;color:#cfe0f5">${n}</span><span id="ccv_${k}" style="float:left;display:inline-block;color:#8fe0b0">${P[k].toFixed(2)}</span></div><input id="cc_${k}" type="range" min="${a}" max="${b}" step="0.01" value="${P[k]}" style="display:block;width:100%;margin:2px 0 0 0"></div>`}
const PRE={
  neutral:{},
  thin:{h:1.02,sh:0.82,ch:0.8,be:0.6,wa:0.72,hi:0.82,at:0.7,lt:0.7,mu:0.8},
  fat:{h:1.0,sh:1.05,ch:1.15,be:1.8,wa:1.45,hi:1.5,at:1.2,lt:1.4,mu:0.9},
  mus:{h:1.05,sh:1.35,ch:1.4,be:0.85,wa:0.78,hi:1.1,at:1.35,lt:1.3,mu:1.6},
  child:{h:0.62,sh:0.85,ch:0.9,be:1.0,wa:0.95,hi:0.95,at:0.95,lt:1.05,hd:1.3,mu:0.9}
};
function buildUI(){
  if(!pd){pd=document.createElement('section');pd.id='ccp';
    pd.style.cssText='position:fixed;left:8px;right:8px;top:52px;width:auto;max-height:44vh;overflow:auto;background:#12161d;color:#dfe8f5;border:1px solid #2a3648;border-radius:12px;padding:8px;z-index:2147483000;font-size:12px;display:none;direction:rtl;box-sizing:border-box;font-family:inherit';
    document.documentElement.appendChild(pd);
  }
  let h='<div style="display:block;width:100%;margin:0 0 8px 0;text-align:right"><span style="display:inline-block;font-weight:700;font-size:13px;color:#e8f0ff">🧍 كراكتر كاستم</span><button id="ccx" style="float:left;background:#222c3a;color:#cfe;border:1px solid #33445c;border-radius:8px;padding:2px 8px">×</button><div style="clear:both"></div></div>';
  h+='<div style="display:block;width:100%;margin:2px 0 6px;overflow:hidden">';
  PRESETS.forEach(([n,k])=>{h+=`<button class="ccpre" data-k="${k}" style="float:right;margin:0 0 6px 6px;background:#1b2431;color:#cfe0f5;border:1px solid #33445c;border-radius:8px;padding:4px 9px;font-size:12px">${n}</button>`});
  h+='<div style="clear:both"></div></div>';
  h+='<div style="display:block;width:100%;margin:2px 0 4px;color:#38BDF8;font-weight:700;font-size:12px;border-bottom:1px solid #24303f;padding-bottom:3px">الجسم</div>';
  BODY.forEach(r=>{h+=rowHTML(r)});
  h+='<div style="display:block;width:100%;margin-top:10px;overflow:hidden"><button id="ccadd" style="width:49%;float:right;background:#1f5c33;color:#dff;border:1px solid #2f8a4e;border-radius:8px;padding:6px">ضيف للمشهد</button><button id="ccrst" style="width:49%;float:left;background:#222c3a;color:#cfe;border:1px solid #33445c;border-radius:8px;padding:6px">رجّع</button></div>';
  h+='<div style="display:block;clear:both;margin-top:8px;color:#7b8ba3;font-size:11px;line-height:1.35">ميش واحد ناعم، أطراف مستديرة وخطوط خفيفة عند المفاصل زي الريفرانس.</div>';
  pd.innerHTML=h;
  $('ccx').onclick=()=>{pd.style.display='none'};
  BODY.forEach(([k])=>{const el=$('cc_'+k);el.oninput=()=>{P[k]=parseFloat(el.value);$('ccv_'+k).textContent=P[k].toFixed(2);build()}});
  pd.querySelectorAll('.ccpre').forEach(b=>{b.onclick=()=>{const pr=PRE[b.dataset.k]||{};Object.keys(P).forEach(k=>P[k]=1);Object.keys(pr).forEach(k=>P[k]=pr[k]);buildUI();build()}});
  $('ccadd').onclick=()=>{if(!grp)build();grp.position.set(0,0,-1.5);try{if(typeof items!=='undefined'&&items&&!items.includes(grp))items.push(grp)}catch(e){}};
  $('ccrst').onclick=()=>{Object.keys(P).forEach(k=>P[k]=1);buildUI();build()};
}
function dock(){
  const dl=$('del'),b=document.createElement('button');b.id='ccopen';b.textContent='🧍 كراكتر';
  (dl?dl.parentNode:document.body).insertBefore(b,dl);
  b.onclick=()=>{if(pd&&pd.style.display==='block')pd.style.display='none';else open()};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dock);else setTimeout(dock,600);
window.ccApi={P,build,open,makeGeo:buildBody,get mesh(){return mesh},get group(){return grp}};
})();
