// ready-room v2 shell: canvas full screen, thin top bar, 7-tab bottom bar, ONE bottom sheet (3 heights).
// Moves the existing panels into the sheet (no tool logic is touched, nodes are moved not cloned).
(function(){
if(window.rsShell)return;
const K=window.kuApi;if(!K)return;
const $=(t,id,p,h)=>{const e=document.createElement(t);if(id)e.id=id;if(h!=null)e.innerHTML=h;if(p)p.appendChild(e);return e};
const S=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const IC={
 room:S('<path d="M3.5 9.5 12 4l8.5 5.5V20h-17z"/><path d="M9.5 20v-6h5v6"/>'),
 furn:S('<rect x="5" y="11" width="14" height="6" rx="1.5"/><path d="M7 11V7.5A1.5 1.5 0 0 1 8.5 6h7A1.5 1.5 0 0 1 17 7.5V11M7 17v2.5M17 17v2.5"/>'),
 char:S('<circle cx="12" cy="7" r="3"/><path d="M6 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/>'),
 light:S('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2h5c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z"/>'),
 cam:S('<rect x="3" y="7" width="13" height="10" rx="2"/><path d="m16 11 5-3v8l-5-3"/>'),
 mat:S('<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16" opacity=".5"/><circle cx="12" cy="12" r="3"/>'),
 edit:S('<path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
 back:S('<path d="m9 6 6 6-6 6"/>'),undo:S('<path d="M9 7 4 12l5 5"/><path d="M4 12h9a6 6 0 0 1 6 6"/>'),redo:S('<path d="m15 7 5 5-5 5"/><path d="M20 12h-9a6 6 0 0 0-6 6"/>'),
 more:S('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>'),
 plus:S('<path d="M12 5v14M5 12h14"/>'),pen:S('<path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16z"/>'),ok:S('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
 up:S('<path d="m6 14 6-6 6 6"/>'),down:S('<path d="m6 10 6 6 6-6"/>')};
const EDIT=[['لف شمال','#rl'],['لف يمين','#rr'],['كبّر','#sp'],['صغّر','#sm'],['لون','#col'],['حذف','#del']];
IC.mesh=S('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12 4 7.5M12 12l8-4.5M12 12v9"/>');
IC.look=S('<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>');
IC.anim=S('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9.5h18M3 14.5h18M8 5v14M16 5v14"/>');
IC.layers=S('<path d="m12 4 9 5-9 5-9-5z"/><path d="m3 14 9 5 9-5"/>');
IC.exp=S('<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 14v5h14v-5"/>');IC.all=S('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>');
IC.quality=S('<path d="m12 3 2.2 5.6 5.8.5-4.4 3.9 1.4 5.8L12 15.7 7 18.8l1.4-5.8L4 9.1l5.8-.5z"/>');
const EDITT={k:'edit',n:'التعديل',i:IC.edit,edit:true,items:[]};
const MODES=[
 {k:'create',n:'إنشاء',i:IC.plus,pat:/إضافة|مجسم|عربي|شخصية|GLB|طبقات/,tools:[
  {k:'add',n:'إضافة',i:IC.furn,items:[['إضافة','#add'],['واقعي','🏺 واقعي'],['عربيات','🚗 عربيات'],['استيراد GLB','#glb'],['مصابيح','#lkopen']]},
  {k:'char',n:'الشخصيات',i:IC.char,items:[['شخصية','#bchar'],['ركّب في عربية','🚘 ركّب في عربية'],['قماش','🧣 قماش'],['غطّي المحدد','🎯*']]},
  {k:'layers',n:'الطبقات',i:IC.layers,items:[['طبقات','#lyopen'],['أدوات','🧰 أدوات']]},EDITT]},
 {k:'model',n:'نمذجة',i:IC.mesh,pat:/Extrude|Bevel|Inset|مودلينج|الفيسات|فيس/,tools:[
  {k:'mdl',n:'مودلينج',i:IC.mesh,items:[['مودلينج+','🔷 مودلينج+']]},
  {k:'faces',n:'الفيسات',i:IC.layers,items:[['محرر الفيسات','#qdopen'],['خامة فيس','🧱 خامة فيس']]},EDITT]},
 {k:'look',n:'خامات',i:IC.look,pat:/خامة|خامات|إضاءة|لمب|بيئة|ظلال|سماء|ضباب/,tools:[
  {k:'room',n:'الغرفة',i:IC.room,room:true,items:[['صور الوجوه','#bf'],['منظور داخلي','#bv'],['حرّر الغرفة','#redit']]},
  {k:'mat',n:'الخامات',i:IC.mat,items:[['خامات','#mtopen'],['لون','#col']]},
  {k:'light',n:'الإضاءة',i:IC.light,items:[['إضاءة','#bli'],['توهج','#ltopen'],['بيئة','#enopen'],['نجوم','⭐ نجوم*']]},
  {k:'qual',n:'الجودة',i:IC.quality,items:[['جودة','#bq'],['أداء','⚙ أداء']]}]},
 {k:'anim',n:'أنيميشن',i:IC.anim,pat:/تايم|لقطة|مسار|حركة|تصدير|كاميرا|فيديو/,tools:[
  {k:'motion',n:'الحركة',i:IC.anim,items:[['حركة','🎞 حركة'],['مسار','🛤 مسار'],['سرعة','📈 سرعة'],['كسر','💥 كسر'],['تايم لاين','~تايم لاين']]},
  {k:'cam',n:'الكاميرا',i:IC.cam,view:true,items:[['كاميرا','#bcam'],['كاميرا حرة','🎥 كاميرا حرة']]},
  {k:'out',n:'التصدير',i:IC.exp,items:[['صورة','#shot'],['فيديو','#bvid'],['GLB','📦 GLB'],['حفظ ملف','#bs']]}]}];
const ALLT={k:'all',n:'كل الأدوات',i:IC.all,all:true,items:[]};
const EXPORT=[['صورة','#shot'],['فيديو','#bvid'],['GLB','📦 GLB'],['حفظ ملف','#bs']];
const css=$('style','rs-css',document.head);
css.textContent=`
html,body{background:#050506!important}
#top,#bot,#ku-top,#ku-sel,#ku-dock,#ku-tabs,#ku-rail,#ku-grid,#ku-sheet,#kk-tlg,#ver{display:none!important}
body>.panel:not(#rs),body>.ku-card{opacity:0!important;pointer-events:none!important}
#rs,#rs *{box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif}
#rs{direction:rtl;color:#e9e9ec}
#rs button{background:transparent;color:#e9e9ec;border:1px solid rgba(255,255,255,.14);border-radius:8px;font-size:13px;min-height:40px;padding:0 10px}
#rs button:active{background:rgba(255,255,255,.1)}
#rs svg{width:22px;height:22px;display:block}
#rs-top{position:fixed;top:0;left:0;right:0;height:48px;padding:6px 8px;padding-top:calc(6px + env(safe-area-inset-top));display:flex;align-items:center;gap:6px;z-index:80;background:linear-gradient(#050506e6,#050506a0);border-bottom:1px solid rgba(255,255,255,.08);height:calc(48px + env(safe-area-inset-top))}
#rs-top button.i{width:40px;padding:0;display:flex;align-items:center;justify-content:center;border-color:transparent}
#rs-name{flex:1;text-align:center;font-size:14px;letter-spacing:.2px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#d8d8dc}
#rs-top button.ex{border-color:#e9e9ec;min-height:34px;font-size:12px;padding:0 12px}
.rs-pop{position:fixed;top:calc(52px + env(safe-area-inset-top));z-index:90;background:#0d0d0f;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:6px;display:none;flex-direction:column;gap:4px;min-width:170px;max-width:92vw;max-height:70vh;overflow:auto}
.rs-pop.show{display:flex}
#rs-pop-ex{left:8px}#rs-pop-more{right:8px}
.rs-pop>button{text-align:right;border-color:transparent!important}
#rs-pop-more #kksvbar{position:static!important;display:flex!important;flex-wrap:wrap;gap:4px;max-width:none!important;width:auto!important;opacity:1!important;pointer-events:auto!important;background:transparent!important;border:0!important;padding:4px!important;transform:none!important;max-height:none!important}
#rs-pop-more a{color:#8a8a92;font-size:12px;padding:8px;text-align:right}
#rs-modes{position:fixed;left:0;right:0;top:calc(48px + env(safe-area-inset-top));height:44px;display:flex;align-items:stretch;z-index:79;background:#050506d9;border-bottom:1px solid rgba(255,255,255,.08)}
#rs-modes button{flex:1;border:0!important;border-radius:0!important;min-height:44px;display:flex;align-items:center;justify-content:center;gap:5px;font-size:11px;color:#8a8a92!important;padding:0 4px}
#rs-modes button svg{width:18px;height:18px}#rs-modes button span{white-space:nowrap}
#rs-modes button.on{background:transparent!important;color:#fff!important;border:0!important;box-shadow:inset 0 -2px 0 #fff}
#rs-modes button.all{flex:none;width:46px;border-inline-end:1px solid rgba(255,255,255,.1)!important}
#rs-sug{position:fixed;top:calc(96px + env(safe-area-inset-top));left:12px;right:12px;display:none;align-items:center;justify-content:space-between;gap:8px;background:#0d0d0f;border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:8px 12px;z-index:85;font-size:12.5px}
#rs-sug.show{display:flex}#rs-sug button{min-height:32px!important;font-size:12px}
#rs-srch{grid-column:1/-1;width:100%;margin-bottom:8px;background:#141416;color:#e9e9ec;border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:10px;font-size:14px}
#rs-grid h4{grid-column:1/-1;margin:6px 0 0;font-size:11px;font-weight:500;color:#8a8a92}
#rs-tabs{position:fixed;left:0;right:0;bottom:0;height:calc(58px + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom);display:flex;z-index:80;background:#050506;border-top:1px solid rgba(255,255,255,.1)}
#rs-tabs button{flex:1;border:0!important;border-radius:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:10px;padding:0;min-height:58px;color:#8a8a92!important}
#rs-tabs button.on{color:#fff!important;box-shadow:inset 0 2px 0 #fff}
#rs-sheet{position:fixed;left:0;right:0;bottom:calc(58px + env(safe-area-inset-bottom));height:44px;z-index:70;background:#0b0b0d;border-top:1px solid rgba(255,255,255,.14);border-radius:16px 16px 0 0;display:flex;flex-direction:column;transition:height .22s ease;touch-action:none}
#rs-sheet.drag{transition:none}
#rs-grab{flex:none;height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;position:relative;cursor:grab}
#rs-grab:before{content:"";position:absolute;top:7px;left:50%;width:38px;height:4px;margin-left:-19px;border-radius:2px;background:rgba(255,255,255,.28)}
#rs-title{font-size:13px;color:#cfcfd4;padding-top:6px}
#rs-chev{width:32px;min-height:30px!important;padding:0!important;border:0!important;margin-top:6px}
#rs-body{flex:1;overflow:auto;padding:4px 12px 14px;touch-action:pan-y;-webkit-overflow-scrolling:touch}
#rs-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
#rs-grid button{min-height:42px;font-size:12.5px;line-height:1.2}
#rs-grid button.on{background:#e9e9ec!important;color:#050506!important;border-color:#e9e9ec}
#rs-extra>*{margin-bottom:10px}
#rs-roombox{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}#rs-extra label{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0;font-size:12.5px;color:#a8a8b0;border-bottom:1px solid rgba(255,255,255,.07)}
#rs-extra input,#rs-extra select{background:#141416;color:#e9e9ec;border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:8px;font-size:14px;width:90px;min-height:38px}
#rs-live>*{position:static!important;display:none!important;width:auto!important;max-width:none!important;max-height:none!important;overflow:visible!important;opacity:1!important;pointer-events:auto!important;margin:0 0 10px!important;transform:none!important;background:#111114!important;border:1px solid rgba(255,255,255,.1)!important;border-radius:12px!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;z-index:auto!important;inset:auto!important}
#rs #rs-live>*:not(.rs-cur){display:none!important}
#rs #rs-live>.rs-cur{display:flex!important;flex-direction:column}
#rs-live .ku-h{display:none!important}
#rs-live button,#rs-live select,#rs-view button,#rs-extra button{background:transparent!important;color:#e9e9ec!important;border:1px solid rgba(255,255,255,.16)!important;border-radius:8px!important;box-shadow:none!important;background-image:none!important}
#rs-live button.on,#rs-view button.on,#rs-live button.ac{background:#e9e9ec!important;color:#050506!important;border-color:#e9e9ec!important}
#rs-live select,#rs-live input:not([type=range]):not([type=checkbox]){background:#141416!important;color:#e9e9ec!important;border:1px solid rgba(255,255,255,.16)!important;border-radius:8px!important}
#rs-live input[type=range],#rs-extra input[type=range]{accent-color:#e9e9ec}
#rs-live button{min-height:38px}
#rs-tabs button.on{background:transparent!important;color:#fff!important;border:0!important}
#rs-top button,#rs-sheet button{background-image:none}
#rs-live input[type=range]{width:100%;min-height:30px}
#rs-live #tlbar{bottom:auto!important}
#rs-view{display:none;margin-bottom:10px}#rs-pop-more button,#rs-pop-ex button{background:transparent!important}
#rs-view #vwbar{position:static!important;display:flex!important;background:transparent!important;border:0!important;padding:0!important;gap:6px;flex-wrap:wrap}
#rs-view #vwbar button{flex:1;min-height:40px;font-size:13px!important;border-radius:8px!important}
#rs-fab{position:absolute;top:-30px;right:14px;height:48px;min-width:48px;padding:0 18px!important;border-radius:24px!important;background:#f4f4f6!important;color:#050506!important;border:0!important;font-size:13px;font-weight:600;display:flex;align-items:center;gap:6px;z-index:2;box-shadow:0 2px 14px rgba(0,0,0,.6)}
#rs-fab svg{width:20px;height:20px}
#kksvtoast{top:calc(56px + env(safe-area-inset-top))!important;z-index:2147482000!important}
#ku-set{z-index:95!important}
`;
const R=$('div','rs',document.body);
const top=$('div','rs-top',R);
const bBack=$('button',null,top,IC.back);bBack.className='i';bBack.title='رجوع';bBack.onclick=()=>{try{location.href='./'}catch(e){}};
const nm=$('div','rs-name',top);nm.textContent=(document.title||'الغرفة').split('·')[0].trim();
const bUndo=$('button',null,top,IC.undo);bUndo.className='i';const bRedo=$('button',null,top,IC.redo);bRedo.className='i';
const bMore=$('button',null,top,IC.more);bMore.className='i';const bEx=$('button',null,top,'تصدير');bEx.className='ex';
bUndo.onclick=()=>{popClose();const b=K.find('↶');b&&b.click()};bRedo.onclick=()=>{popClose();const b=K.find('↷');b&&b.click()};
const popEx=$('div','rs-pop-ex',R);popEx.className='rs-pop';const popMore=$('div','rs-pop-more',R);popMore.className='rs-pop';
function popClose(){popEx.classList.remove('show');popMore.classList.remove('show')}
bEx.onclick=()=>{const w=popEx.classList.contains('show');popClose();if(!w)popEx.classList.add('show')};
bMore.onclick=()=>{const w=popMore.classList.contains('show');popClose();if(!w)popMore.classList.add('show')};
EXPORT.forEach(t=>{const b=$('button',null,popEx,t[0]);b.onclick=()=>{popClose();runT(t[1])}});
const bOpen=$('button',null,popMore,'فتح ملف');bOpen.onclick=()=>{popClose();runT('#bl')};
const bSet=$('button',null,popMore,'الإعدادات واللغة');bSet.onclick=()=>{popClose();const g=document.querySelector('#ku-top>button');g&&g.click()};
const sheet=$('div','rs-sheet',R);const grab=$('div','rs-grab',sheet);const title=$('div','rs-title',grab);const chev=$('button','rs-chev',grab,IC.up);
const fab=$('button','rs-fab',sheet);
const body=$('div','rs-body',sheet);const grid=$('div','rs-grid',body);const extra=$('div','rs-extra',body);const roomBox=$('div','rs-roombox',extra);roomBox.style.display='none';const vw=$('div','rs-view',body);const live=$('div','rs-live',body);
const tabs=$('div','rs-tabs',R);const modesEl=$('div','rs-modes',R);const sug=$('div','rs-sug',R);
let cur=null,state=0,curMode=null,toolIdx={},stM={};try{const m=JSON.parse(localStorage.getItem('rs_modes')||'{}');toolIdx=m.t||{};stM=m.s||{}}catch(e){}
const saveM=()=>{try{localStorage.setItem('rs_modes',JSON.stringify({t:toolIdx,s:stM,m:curMode&&curMode.k}))}catch(e){}};
const H=()=>[44,Math.round(innerHeight*.44),innerHeight-58-96-8];
function setState(s,anim){state=Math.max(0,Math.min(2,s));sheet.classList.remove('drag');sheet.style.height=H()[state]+'px';chev.innerHTML=state>0?IC.down:IC.up}
function closeCards(){[...live.children].forEach(e=>{const open=e.classList.contains('rs-cur')||e.classList.contains('show')||e.style.display!=='none';if(!open)return;const x=e.querySelector('.ku-h button');if(x)try{x.click()}catch(_){}e.classList.remove('show');e.style.display='none';e.classList.remove('rs-cur')})}
function hideCards(){[...live.children].forEach(e=>e.classList.remove('rs-cur'))}
function runT(target){K.close();closeCards();const b=K.find(target);if(b)b.click();else console.log('rs: missing '+target)}
function toolBtn(t,i,mode){const b=$('button',null,tabs,t.i+'<span>'+t.n+'</span>');b.onclick=()=>{popClose();if(cur===t&&state>0){setState(0);return}toolIdx[mode.k]=i;renderTab(t);setState(Math.max(state,1));saveM()}}
function itemBtn(p,l,tg,mk){const b=$('button',null,p,l);b.onclick=()=>{runT(tg);if(state<1)setState(1);if(mk&&curMode&&mk!==curMode.k)suggest(mk)};return b}
function renderTab(t){cur=t;title.textContent=t.n;grid.innerHTML='';
 if(t.all){const q=$('input','rs-srch',grid);q.placeholder='ابحث عن أداة';q.type='search';const box=$('div',null,grid);box.style.cssText='display:contents';
  const draw=f=>{[...grid.children].forEach(c=>{if(c!==q)c.remove()});
   MODES.forEach(m=>{const all=[];m.tools.forEach(tt=>{if(tt.edit){if(m.k==='create')EDIT.forEach(x=>all.push(x));return}tt.items.forEach(x=>all.push(x))});const its=all.filter(x=>!f||x[0].includes(f));if(!its.length)return;$('h4',null,grid,m.n);its.forEach(([l,tg])=>itemBtn(grid,l,tg,m.k))});
   if(!f||'فتح ملف'.includes(f)){$('h4',null,grid,'ملف');itemBtn(grid,'فتح ملف','#bl');const s=$('button',null,grid,'الإعدادات');s.onclick=()=>{const g=document.querySelector('#ku-top>button');g&&g.click()}}};
  q.oninput=()=>draw(q.value.trim());draw('')}
 else{const items=t.edit?EDIT.concat(t.items):t.items;items.forEach(([l,tg])=>itemBtn(grid,l,tg))}
 roomBox.style.display=t.room?'grid':'none';vw.style.display=t.view?'block':'none';
 [...tabs.children].forEach((b,i)=>b.classList.toggle('on',curMode&&curMode.tools[i]===t));hideCards()}
function setMode(m,keep){if(curMode===m&&keep)return;if(curMode)stM[curMode.k]=state;curMode=m;tabs.innerHTML='';m.tools.forEach((t,i)=>toolBtn(t,i,m));
 [...modesEl.children].forEach(b=>b.classList.toggle('on',b.dataset.k===m.k));
 const i=Math.min(toolIdx[m.k]||0,m.tools.length-1);renderTab(m.tools[i]);setState(stM[m.k]!=null?stM[m.k]:0);saveM();sug.classList.remove('show')}
const allB=$('button',null,modesEl,IC.all);allB.className='all';allB.title='كل الأدوات';allB.onclick=()=>{popClose();if(cur===ALLT&&state>0){setState(0);return}curMode&&(curMode=curMode);cur=ALLT;[...modesEl.children].forEach(b=>b.classList.remove('on'));allB.classList.add('on');renderTab(ALLT);setState(2)};
MODES.forEach(m=>{const b=$('button',null,modesEl,m.i+'<span>'+m.n+'</span>');b.dataset.k=m.k;b.onclick=()=>{popClose();allB.classList.remove('on');setMode(m,false)}});
let sugT=0;
function suggest(k){const m=MODES.find(x=>x.k===k);if(!m||(curMode&&curMode.k===k))return;sug.innerHTML='<span>اقتراح: وضع '+m.n+'</span>';const go=$('button',null,sug,'روح');go.onclick=()=>{setMode(m,false)};const no=$('button',null,sug,'✕');no.onclick=()=>sug.classList.remove('show');sug.classList.add('show');clearTimeout(sugT);sugT=setTimeout(()=>sug.classList.remove('show'),7000)}
// room inputs are moved into #ku-room by md-ui a bit later: retry until they are in the room tab
(function room(){const r=document.getElementById('ku-room');if(r&&r.children.length){[...r.children].forEach(c=>roomBox.appendChild(c))}setTimeout(room,800)})();
// sheet drag (3 snap heights)
let dy=0,sy=0,sh=0,moved=0,pid=null,t0=0;
grab.onpointerdown=e=>{if(e.target.closest('#rs-fab'))return;pid=e.pointerId;sy=e.clientY;sh=sheet.getBoundingClientRect().height;moved=0;t0=Date.now();sheet.classList.add('drag');grab.setPointerCapture(pid)};
grab.onpointermove=e=>{if(pid==null)return;const d=sy-e.clientY;if(Math.abs(d)>4)moved=1;const h=H();sheet.style.height=Math.max(h[0],Math.min(h[2],sh+d))+'px'};
grab.onpointerup=e=>{if(pid==null)return;pid=null;sheet.classList.remove('drag');const h=H(),now=sheet.getBoundingClientRect().height;if(!moved){setState(state?0:1);return}
 const v=(sy-e.clientY)/Math.max(1,Date.now()-t0);let best=0,bd=1e9;h.forEach((x,i)=>{const d=Math.abs(x-now-v*120);if(d<bd){bd=d;best=i}});setState(best)};
chev.onclick=e=>{e.stopPropagation();setState(state?0:1)};
// primary action: changes with the phase
function selected(){try{return typeof sel!=='undefined'&&sel&&sel.parent?sel:null}catch(e){return null}}
let phase='';
function setFab(p){if(p===phase)return;phase=p;fab.innerHTML=p==='add'?IC.plus+'<span>أضف</span>':p==='edit'?IC.pen+'<span>عدّل</span>':IC.ok+'<span>تم</span>'}
fab.onclick=e=>{e.stopPropagation();if(phase==='done'){setState(0);return}
 if(phase==='add'){setMode(MODES[0],false);renderTab(MODES[0].tools[0]);setState(1);runT('#add')}else{renderTab(EDITT);tabs.querySelectorAll('button').forEach(b=>b.classList.remove('on'));setState(1)}};
// adoption of floating panels into the sheet
const SKIP=new Set(['rs','ku','top','bot','faces','kksvtoast','kksvbar','vwbar','kk-tlg','ku-set','scanov']);
const seen=new WeakSet();
function adopt(){
 const v=document.getElementById('vwbar');if(v&&v.parentElement!==vw)vw.appendChild(v);
 const cand=[];[...document.body.children].forEach(e=>cand.push(e));
 const tl=document.getElementById('tlbar');if(tl&&tl.parentElement!==live)cand.push(tl);
 cand.forEach(e=>{if(!e.tagName||e.parentElement===live||SKIP.has(e.id)||e.closest('#rs'))return;if(['CANVAS','SCRIPT','STYLE','BUTTON','VIDEO','A','LINK'].includes(e.tagName))return;
  const cs=getComputedStyle(e);if(cs.display==='none'||(cs.position!=='fixed'&&e.id!=='tlbar'))return;
  const r=e.getBoundingClientRect();if(r.width>innerWidth*.95&&r.height>innerHeight*.8)return;if(!e.querySelector('button,input,select')&&e.id!=='tlbar')return;
  live.appendChild(e);[...e.children].slice(0,3).forEach(c=>{if(/اسحب من هنا/.test(c.textContent||'')&&(c.textContent||'').length<30)c.style.display='none'})});
 // newly visible card => swap content, open sheet
 [...live.children].forEach(e=>{const vis=e.classList.contains('show')||e.style.display!=='none';
  if(vis&&!e.classList.contains('rs-cur')&&!seen.has(e)){seen.add(e);[...live.children].forEach(o=>{if(o!==e)o.classList.remove('rs-cur')});e.classList.add('rs-cur');if(state<1)setState(1);const tx=(e.innerText||'').slice(0,400);const mm=MODES.find(m=>m.pat&&m.pat.test(tx)&&(!curMode||m.k!==curMode.k)&&m.k!=='create');if(mm)suggest(mm.k)}
  if(!vis){seen.delete(e);e.classList.remove('rs-cur')}});
}
let lastSel=null;
setInterval(()=>{try{adopt()}catch(e){}
 const s=selected();const live1=[...live.children].some(c=>c.classList.contains('rs-cur'));
 setFab(state===2&&live1?'done':s?'edit':'add');fab.style.display=(cur===ALLT&&state>0)?'none':'flex';
 
 // credits link
 const a=document.querySelector('body>a[href="credits.html"]');if(a&&a.parentElement!==popMore){a.style.cssText='';popMore.appendChild(a)}
 const kb=document.getElementById('kksvbar');if(kb&&kb.parentElement!==popMore)popMore.insertBefore(kb,popMore.firstChild);
},250);
(()=>{let k='create';try{k=JSON.parse(localStorage.getItem('rs_modes')||'{}').m||'create'}catch(e){}setMode(MODES.find(x=>x.k===k)||MODES[0],false)})();setFab('add');
addEventListener('resize',()=>setState(state));
window.rsShell={setState,renderTab,MODES,setMode,live,suggest};
})();
