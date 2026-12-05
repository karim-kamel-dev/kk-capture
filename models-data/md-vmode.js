// v2 only: three viewport modes (like Blender): solid grey @ pixel ratio 1 (default), materials @ 2, render @ highest.
// Solid grey swaps the materials only for the duration of each render call, so no other module ever sees the grey material.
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
R.render=function(s,c){let on=false;try{on=mode==='solid'&&!(typeof xBusy!=='undefined'&&xBusy)}catch(e){on=mode==='solid'}
 if(!on)return orig(s,c);swap(s);try{return orig(s,c)}finally{restore()}};
function setPR(pr){if(Math.abs(R.getPixelRatio()-pr)>.01){R.setPixelRatio(pr);size()}}
function apply(m,persist){mode=m;const d=MODES[m];
 try{if(d.q){Object.assign(Q,{env:true,ao:true,bloom:true,aa:true,soft:true,hq:true})}else{Object.assign(Q,{env:false,ao:false,bloom:false,aa:false,soft:false,hq:false})}}catch(e){}
 setPR(d.pr);try{compKey='x';applyQ()}catch(e){}
 if(typeof comp!=='undefined'&&comp){try{comp.setPixelRatio(d.pr);comp.setSize(innerWidth,innerHeight)}catch(e){}}
 [...pill.children].forEach(b=>b.classList.toggle('on',b.dataset.k===m));
 if(persist){try{localStorage.setItem('rs_view',m)}catch(e){}}}
const pill=document.createElement('div');pill.id='rs-vm';
Object.keys(MODES).forEach(k=>{const b=document.createElement('button');b.dataset.k=k;b.textContent=MODES[k].n;b.onclick=()=>apply(k,true);pill.appendChild(b)});
const st=document.createElement('style');st.textContent='#rs-vm{position:fixed;left:8px;top:calc(100px + env(safe-area-inset-top));z-index:60;display:flex;gap:2px;padding:3px;border-radius:16px;background:rgba(11,12,14,.72);border:1px solid rgba(255,255,255,.14);direction:rtl}#rs-vm button{min-height:30px;padding:0 11px;border:0;border-radius:13px;background:transparent;color:#dcdee4;font:500 12px "IBM Plex Sans Arabic",sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.75)}#rs-vm button.on{background:#e9e9ec;color:#050506;text-shadow:none}#rs-prog{top:calc(146px + env(safe-area-inset-top))!important}';
document.head.appendChild(st);document.body.appendChild(pill);
window.viewApi={set:k=>apply(k,true),get:()=>mode};
apply(mode,false);
})();
