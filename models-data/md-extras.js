// 👥 شخصيات إضافية (24 شخصية ثابتة بدون هيكل) - Characters_Extras_01 by Elbolillo, CC-BY 4.0
// https://sketchfab.com/3d-models/characters-extras-01-1811cbd6cdb744a2beecf9f3ce7a0ded
// الملف models-data/extras01.glb (8MB) بيتحمّل مرة واحدة أول ما حد يضيف شخصية منهم، مش مع بداية التطبيق.
(function(){
if(typeof CAT==='undefined'||typeof GLTFLoader==='undefined'||window.__extras)return;window.__extras=1;
const H=1.75;let P=null,SRC=null,warned=0;
function loadChunks(){const N=46;window.__x01=window.__x01||{};return Promise.all(Array.from({length:N},(_,i)=>window.__x01[i]?1:new Promise((ok,no)=>{const e=document.createElement('script');e.src='models-data/x01-'+String(i).padStart(2,'0')+'.js';e.onload=ok;e.onerror=()=>no(new Error('chunk '+i));document.body.appendChild(e)}))).then(()=>{let t='';for(let i=0;i<N;i++)t+=window.__x01[i];const a=atob(t),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);window.__x01={};return u.buffer})}
function load(){return P||(P=loadChunks().then(buf=>new Promise((ok,no)=>new GLTFLoader().parse(buf,'',gl=>{SRC={};
 gl.scene.updateMatrixWorld(true);
 gl.scene.traverse(o=>{if(/^Character_/.test(o.name)&&!/_0$/.test(o.name)&&o.children.some(c=>c.isMesh||c.children.some(d=>d.isMesh)))SRC[o.name]=o});ok(SRC)},no))).catch(e=>{P=null;throw e}))}
function label(n){const m=n.match(/^Character_(?:(Male)_(\d+)|(\d+)_Female)(.*)$/);if(!m)return null;const male=!!m[1],id=m[2]||m[3];let x=m[4]||'';x=/01/.test(x)?' ب':(/Exotic/.test(x)?' أ':'');return (male?'👥 رجل ':'👥 ست ')+id+x}
// الأسماء معروفة من الملف نفسه (ثابتة) عشان القايمة تظهر من غير تحميل الملف
const NAMES=['Character_47_Female','Character_Male_46','Character_Male_47','Character_Male_48','Character_Male_49','Character_Male_50','Character_Male_51','Character_48_Female','Character_49_Female','Character_Male_52','Character_Male_53','Character_50_Female','Character_51_Female','Character_Male_54','Character_Male_55','Character_52_Female','Character_53_Female','Character_54_Female','Character_55_Female','Character_56_Female_Exotic_dancer','Character_56_Female_Exotic_dancer_01','Character_Male_56','Character_57_Female','Character_Male_57'];
function make(node){const G=new THREE.Group();
 const ph=new THREE.Mesh(new THREE.CapsuleGeometry(.22,H-.44,4,8),new THREE.MeshBasicMaterial({color:0x8899aa,transparent:true,opacity:.25}));ph.position.y=H/2;ph.userData.ph=1;G.add(ph);
 load().then(src=>{const s=src[node];if(!s)throw new Error('missing '+node);const c=s.clone(true);const w=new THREE.Group();w.add(c);
  const par=new THREE.Matrix4();c.matrixAutoUpdate=true;
  const b=new THREE.Box3().setFromObject(s);const sz=b.getSize(new THREE.Vector3());const k=H/Math.max(sz.y,1e-6);
  const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;
  // نفس الوضع العالمي للأصل بس متوسّط وعلى الأرض
  s.updateWorldMatrix(true,false);c.matrixAutoUpdate=false;c.matrix.copy(s.matrixWorld);c.matrixWorldNeedsUpdate=true;
  w.scale.setScalar(k);w.position.set(-cx*k,-b.min.y*k,-cz*k);
  const Z=new THREE.Group();Z.rotation.y=-Math.PI/2;Z.add(w);G.remove(ph);G.add(Z);G.userData.ready=true;G.updateMatrixWorld(true);if(typeof shade==='function'){try{shade(G)}catch(e){}}
 }).catch(e=>{if(!warned++)alert('تحميل الشخصيات الإضافية فشل: '+(e.message||e))});
 return G}
const sel=document.getElementById('cat');const og=document.createElement('optgroup');og.label='👥 شخصيات إضافية (Elbolillo، CC-BY 4.0)';
NAMES.forEach(n=>{const l=label(n);if(!l)return;CAT[l]=()=>make(n);const o=document.createElement('option');o.value=o.textContent=l;og.appendChild(o)});
sel.appendChild(og);window.extrasApi={names:NAMES.map(label),load};
})();
;(function(){var s=document.createElement('script');s.src='models-data/md-rig.js';document.body.appendChild(s)})();
