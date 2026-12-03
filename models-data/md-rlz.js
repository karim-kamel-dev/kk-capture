// ready-room realism: CC0 photo textures (Poly Haven) applied per environment.
// Chunks md-t0-0..5.js hold one concatenated JPEG blob as base64 in TXT["rt#k"].
(function(){
"use strict";
const INFO={"woodworn":[0,63426],"yplaster":[63426,71230],"greytiles":[134656,95244],"tiles06":[229900,73542],"wplaster":[303442,102629],"parquet":[406071,94935],"wood":[501006,79703],"brick":[580709,195391],"inttiles":[776100,78598],"wtiles":[854698,82361]};
const NCH=6;
// env -> floor [texId, metersPerTile, tint?], wall [texId, metersPerTile, tint?], l = light override
const MAP={
 ahwa:{f:["woodworn",2.4],w:["yplaster",2.2,0xd9bd97],l:{hemi:.85,sun:.55,az:40,el:35,hc:0xffe0b8,sc:0xffc98a}},
 market:{f:["greytiles",2.4],w:["wplaster",3,0xeef0f2],l:{hemi:1.3,sun:.8,az:35,el:65,hc:0xf2f6ff,sc:0xffffff}},
 class:{f:["wood",2.6,0xd8c39a],w:["wplaster",2.6,0xe8dec4],l:{hemi:1.1,sun:.9,az:60,el:50,hc:0xfff4e0,sc:0xfff0d0}},
 clinic:{f:["tiles06",2.2],w:["wtiles",2.4],l:{hemi:1.3,sun:.8,az:35,el:60,hc:0xffffff,sc:0xffffff}},
 rest:{f:["parquet",2.4],w:["brick",2.4,0xd89a8a],l:{hemi:.95,sun:.6,az:30,el:40,hc:0xffe8cc,sc:0xffd0a0}},
 cafe:{f:["wood",2.4],w:["brick",2.4],l:{hemi:1.05,sun:.75,az:55,el:45,hc:0xfff0dd,sc:0xffe2b8}},
 bath:{f:["inttiles",1.8],w:["wtiles",2.2],l:{hemi:1.15,sun:.6,az:35,el:60,hc:0xeaf2ff,sc:0xf0f6ff}},
 hosp_rec:{f:["tiles06",2.4],w:["wtiles",2.6],l:{hemi:1.3,sun:.8,az:35,el:60,hc:0xf5faff,sc:0xffffff}},
 hosp_ward:{f:["tiles06",2.4],w:["wtiles",2.6],l:{hemi:1.25,sun:.75,az:40,el:55,hc:0xfdf8f0,sc:0xffffff}}
};
let blob=null;const tcache={};
function rtBlob(cb){
 if(blob)return cb(blob);
 window.TXT=window.TXT||{};
 let p=Promise.resolve();
 for(let k=0;k<NCH;k++)p=p.then(()=>TXT["rt#"+k]?0:loadScript("models-data/md-t0-"+k+".js"));
 p.then(()=>{
  const parts=[];for(let k=0;k<NCH;k++)parts.push(TXT["rt#"+k]||"");
  const b=atob(parts.join("")),u=new Uint8Array(b.length);
  for(let j=0;j<b.length;j++)u[j]=b.charCodeAt(j);
  blob=u.buffer;cb(blob);
 }).catch(()=>{});
}
function rtTex(id){
 return new Promise(ok=>{
  if(tcache[id])return ok(tcache[id]);
  rtBlob(ab=>{
   const e=INFO[id];if(!e)return ok(null);
   const url=URL.createObjectURL(new Blob([ab.slice(e[0],e[0]+e[1])],{type:"image/jpeg"}));
   new THREE.TextureLoader().load(url,t=>{
    t.colorSpace=THREE.SRGBColorSpace||undefined;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.anisotropy=8;
    URL.revokeObjectURL(url);
    tcache[id]=t;ok(t);
   },undefined,()=>ok(null));
  });
 });
}
function faceTexSet(i,tex,rx,ry,tint){
 const t=tex.clone();t.repeat.set(rx,ry);t.needsUpdate=true;
 faceTex[i]=t;faceUrl[i]=null;
 if(faceMesh[i]){const m=mat(i);if(tint)m.color.setHex(tint);faceMesh[i].material=m}
}
function applyRealism(v){
 const d=MAP[v];
 if(!d||$("rshp").value!=="box")return;
 if(d.l){Object.assign(LS,d.l);applyLight()}
 const ex=exd;
 const w=+$("W").value+ex[1]+ex[3],l=+$("L").value+ex[0]+ex[2],h=+$("H").value+ex[4]+ex[5];
 Promise.all([rtTex(d.f[0]),d.w?rtTex(d.w[0]):Promise.resolve(null)]).then(r=>{
  const ft=r[0],wt=r[1];
  if($("renv").value!==v)return; // user switched envs meanwhile
  if(ft)faceTexSet(4,ft,w/d.f[1],l/d.f[1],d.f[2]);
  if(wt)for(let i=0;i<4;i++){
   const horiz=(i===0||i===2)?w:l;
   faceTexSet(i,wt,horiz/d.w[1],h/d.w[1],d.w[2]);
  }
 });
}
try{sun.shadow.radius=3}catch(e){}
const re=$("renv"),prev=re.onchange;
re.onchange=e=>{prev(e);applyRealism(e.target.value)};
})();
