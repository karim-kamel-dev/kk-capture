// شخصية مرسومة (2D-look): مجسم 3D بسيط + تكستشر مرسوم باليد (كود) + تظليل كرتوني + خط تحديد. بدون عضم/حركة.
(function(){"use strict";
if(window.toonApi||typeof CAT==='undefined')return;
const NAME='🎨 شخصية مرسومة (2D)';
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function brush(x,a,b,w,col,n){x.strokeStyle=col;x.lineCap='round';for(let i=0;i<(n||1);i++){x.lineWidth=w*(.7+rnd()*.6);x.beginPath();x.moveTo(a[0]+rnd()*3,a[1]+rnd()*3);x.quadraticCurveTo((a[0]+b[0])/2+(rnd()-.5)*8,(a[1]+b[1])/2+(rnd()-.5)*8,b[0],b[1]);x.stroke()}}
// ---- الوش والراس (sphere UV: الأمام عند u=.25)
function headTex(){const W=2048,H=1024,c=cv(W,H),x=c.getContext('2d');
 x.fillStyle='#d9955f';x.fillRect(0,0,W,H);
 // ظل مرسوم: بقع داكنة على الجنب والتحت (بدون تدرج ناعم)
 x.fillStyle='#c27c48';x.beginPath();x.ellipse(W*.04,H*.55,W*.07,H*.4,0,0,7);x.fill();x.beginPath();x.ellipse(W*.46,H*.55,W*.07,H*.4,0,0,7);x.fill();
 x.fillStyle='#b66f3f';x.fillRect(0,H*.82,W,H*.18);
 // شعر: غطا غامق فوق + سوالف
 x.fillStyle='#1d1612';x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,H*.24);
 for(let i=W;i>=0;i-=64){x.lineTo(i,H*.24+Math.sin(i*.02)*H*.02+(Math.abs(i-W*.25)<W*.12?H*.0:H*.07))}x.closePath();x.fill();
 x.fillRect(0,H*.2,W*.14,H*.2);x.fillRect(W*.36,H*.2,W*.14,H*.2);x.fillRect(W*.5,H*.1,W*.5,H*.4);x.fillRect(W*.86,H*.1,W*.14,H*.4);
 for(let i=0;i<60;i++){const u=rnd()*W;brush(x,[u,2],[u+(rnd()-.5)*40,H*.2],3,'#3a2d24')}
 const fx=W*.25,ey=H*.5;
 x.save();x.translate(fx,ey);x.scale(1.5,1.5);x.translate(-fx,-ey);
 // خدود
 x.fillStyle='rgba(222,100,90,.55)';[-1,1].forEach(s=>{x.beginPath();x.ellipse(fx+s*150,ey+75,46,26,0,0,7);x.fill()});
 // عيون: أبيض + قزحية + بؤبؤ + جفن علوي تقيل + حواجب تقيلة
 [-1,1].forEach(s=>{const ex=fx+s*78;
  x.fillStyle='#fffaf0';x.beginPath();x.ellipse(ex,ey,40,27,0,0,7);x.fill();
  x.fillStyle='#4b2e1b';x.beginPath();x.ellipse(ex+s*3,ey+2,19,22,0,0,7);x.fill();
  x.fillStyle='#0c0907';x.beginPath();x.ellipse(ex+s*3,ey+2,10,12,0,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(ex+s*3-7,ey-8,6,0,7);x.fill();
  x.lineCap='round';x.strokeStyle='#120d0a';x.lineWidth=11;x.beginPath();x.moveTo(ex-s*44,ey-6);x.quadraticCurveTo(ex,ey-40,ex+s*44,ey-4);x.stroke();
  x.lineWidth=5;x.beginPath();x.moveTo(ex-38,ey+26);x.quadraticCurveTo(ex,ey+36,ex+38,ey+26);x.stroke();
  // حواجب غاضبة/تقيلة
  x.lineWidth=17;x.strokeStyle='#1d1612';x.beginPath();x.moveTo(ex-s*58,ey-62+s*(-1)*0);x.lineTo(ex+s*(-6),ey-62-0);x.stroke();
  x.save();x.translate(ex,ey-62);x.rotate(s*.42);x.fillStyle='#1d1612';x.beginPath();x.ellipse(0,0,62,17,0,0,7);x.fill();x.restore()});
 // مناخير + بقّ
 brush(x,[fx-5,ey+30],[fx-12,ey+62],6,'#8a4f2b');brush(x,[fx-12,ey+62],[fx+8,ey+66],6,'#8a4f2b');
 x.strokeStyle='#4a1f17';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(fx-34,ey+112);x.quadraticCurveTo(fx,ey+98,fx+34,ey+112);x.stroke();
 x.fillStyle='#8f2b2b';x.beginPath();x.ellipse(fx,ey+118,20,7,0,0,7);x.fill();
 // خطوط حبر خفيفة (تفاصيل مرسومة)
 brush(x,[fx-60,ey+150],[fx+60,ey+150],3,'rgba(80,40,20,.5)');
 x.restore();
 return tex(c)}
// ---- الجاكيت: لون مسطح + بقع ظل مرسومة + طيّات حبر + سوستة
function jacketTex(){const W=1024,H=512,c=cv(W,H),x=c.getContext('2d');
 x.fillStyle='#d8582d';x.fillRect(0,0,W,H);
 x.fillStyle='#b8431f';for(let i=0;i<9;i++){x.beginPath();x.ellipse(rnd()*W,H*(.62+rnd()*.35),70+rnd()*60,28+rnd()*20,0,0,7);x.fill()}
 x.fillStyle='#ef7a46';for(let i=0;i<7;i++){x.beginPath();x.ellipse(rnd()*W,H*(.05+rnd()*.3),60+rnd()*50,18+rnd()*14,0,0,7);x.fill()}
 for(let i=0;i<14;i++){const u=rnd()*W,v=H*(.25+rnd()*.5);brush(x,[u,v],[u+60+rnd()*60,v+(rnd()-.5)*30],4,'#4a1a0a')}
 x.strokeStyle='#26120a';x.lineWidth=8;x.beginPath();x.moveTo(W*.25,0);x.lineTo(W*.25,H);x.stroke();
 for(let i=0;i<14;i++){x.fillStyle='#e9d9b8';x.fillRect(W*.25-6,i*(H/14)+4,12,9)}
 return tex(c)}
function pantsTex(){const W=512,H=512,c=cv(W,H),x=c.getContext('2d');x.fillStyle='#2f5d6b';x.fillRect(0,0,W,H);
 x.fillStyle='#244a56';for(let i=0;i<10;i++){x.beginPath();x.ellipse(rnd()*W,rnd()*H,50,16,0,0,7);x.fill()}
 for(let i=0;i<16;i++){const u=rnd()*W,v=rnd()*H;brush(x,[u,v],[u+40,v+(rnd()-.5)*40],4,'#10262d')}
 x.fillStyle='#e9d9b8';x.fillRect(0,H*.9,W,H*.1);return tex(c)}
function shoeTex(){const W=512,H=256,c=cv(W,H),x=c.getContext('2d');x.fillStyle='#f1e9d6';x.fillRect(0,0,W,H);
 x.fillStyle='#d8cdb2';x.fillRect(0,H*.7,W,H*.3);x.fillStyle='#6b5a46';x.fillRect(0,H*.9,W,H*.1);
 x.strokeStyle='#26120a';x.lineWidth=6;for(let i=0;i<5;i++){x.beginPath();x.moveTo(W*.2,H*(.18+i*.08));x.lineTo(W*.3,H*(.22+i*.08));x.stroke()}return tex(c)}
function skinTex(col){const c=cv(64,64),x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,64,64);return tex(c)}
const grad=(()=>{const d=new Uint8Array([70,70,70,255,150,150,150,255,215,215,215,255,255,255,255,255]);const t=new THREE.DataTexture(d,4,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const outMat=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uT:{value:.0065}},
 vertexShader:'uniform float uT;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vec2 o=normalize((projectionMatrix*vec4(n,0.)).xy);p.xy+=o*uT*p.w;gl_Position=p;}',
 fragmentShader:'void main(){gl_FragColor=vec4(.07,.045,.035,1.);}'});
function part(G,geo,map,p,s,r){const m=new THREE.Mesh(geo,new THREE.MeshToonMaterial({map,gradientMap:grad,color:0xffffff}));m.position.set(...p);m.scale.set(...s);if(r)m.rotation.set(...r);
 const o=new THREE.Mesh(geo,outMat);o.raycast=()=>{};o.userData.outline=1;m.add(o);G.add(m);return m}
function build(){
 const G=new THREE.Group(),sp=(w=20,h=14)=>new THREE.SphereGeometry(1,w,h),cy=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,14,1);
 const J=jacketTex(),P=pantsTex(),S=shoeTex(),K=skinTex('#d9955f'),HT=headTex();
 // رجلين + جزم
 [-1,1].forEach(s=>{part(G,cy(.14,.17,.74),P,[s*.14,.5,0],[1,1,1]);part(G,sp(14,10),S,[s*.14,.1,.07],[.15,.1,.25]);
  part(G,cy(.18,.18,.06),skinTex('#e9d9b8'),[s*.14,.2,0],[1,1,1])});
 // جاكيت منفوخ: 3 طبقات
 part(G,sp(),J,[0,1.02,0],[.42,.2,.32]);part(G,sp(),J,[0,1.24,0],[.46,.23,.35]);part(G,sp(),J,[0,1.46,0],[.4,.2,.3]);
 // دراعات + ايدين قدّام
 [-1,1].forEach(s=>{part(G,sp(),J,[s*.5,1.34,.0],[.15,.3,.16],[0,0,s*.35]);part(G,sp(),J,[s*.36,1.1,.2],[.14,.2,.14],[.9,0,s*.25]);part(G,sp(12,8),K,[s*.1,1.1,.4],[.09,.08,.09])});
 // رقبة + راس + ودان + كعكة شعر
 part(G,cy(.08,.09,.14),K,[0,1.62,0],[1.1,1,1.1]);
 const h=part(G,sp(32,20),HT,[0,1.9,0],[.32,.34,.31]);
 [-1,1].forEach(s=>part(G,sp(10,8),K,[s*.32,1.88,0],[.045,.08,.06]));
 part(G,sp(12,9),skinTex('#1d1612'),[0,2.27,-.07],[.1,.1,.1]);
 G.scale.setScalar(.86);
 return G}
CAT[NAME]=build;
const sel=document.getElementById('cat');if(sel){const o=document.createElement('option');o.textContent=NAME;sel.insertBefore(o,sel.firstChild.nextSibling)}
window.toonApi={build,outMat};
const D={};['en','es','it','de','fr','zh','ja','ko'].forEach((l,i)=>D[l]={[NAME]:['🎨 Painted character (2D look)','🎨 Personaje pintado (look 2D)','🎨 Personaggio dipinto (look 2D)','🎨 Gemalte Figur (2D-Look)','🎨 Personnage peint (look 2D)','🎨 手绘角色(2D风格)','🎨 手描きキャラ(2Dルック)','🎨 손그림 캐릭터(2D 룩)'][i]});
function go(){if(window.kuT&&kuT.add)kuT.add(D);else setTimeout(go,300)}go();
})();

;(function(){var s=document.createElement("script");s.src="models-data/md-extras.js";document.body.appendChild(s)})();
