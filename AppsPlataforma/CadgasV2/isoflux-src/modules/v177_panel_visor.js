/* ===== V44.6 · Panel de propiedades: tamaño ajustable y modo visor =====
   · En computador el panel abre con la mitad del ancho del dibujo. Se arrastra por su franja, se ajusta desde cualquier borde o esquina, y se
     maximiza o minimiza con los botones de la franja. Tamaño y posición se recuerdan (iso_panel_geo); doble clic en la franja: los iniciales.
   · El botón de la izquierda cambia a «visor»: la pieza del elemento seleccionado en 3D a un lado y sus propiedades al otro.
     Las propiedades del visor SON el mismo panel (#pp), que solo cambia de lugar y de estilo: no se copian campos ni datos, así que se
     puede cambiar de modo con un campo a medio escribir. La elección se recuerda (iso_panel). */
(function(root){
'use strict';
const $=i=>document.getElementById(i),pp=$('pp');if(!pp)return;
const X=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),lee=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}},pon=(k,v)=>{try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
let M='clasico';try{if(localStorage.getItem('iso_panel')==='visor')M='visor';}catch(e){}
let G=lee('iso_panel_geo'),EST='';/* '', 'max' o 'min' */
const pc=()=>innerWidth>760&&!window.MOVIL,visible=()=>!document.body.classList.contains('nopp')&&!document.body.classList.contains('fs50')&&getComputedStyle(pp).display!=='none';
const uno=()=>typeof sel!=='undefined'&&sel&&(sel.k==='n'||sel.k==='p')&&!(ms&&ms.length>1);
const VP='body.pp177 #pp',css=document.createElement('style');
css.textContent=`#pp #x24{display:none!important}#ppg24{position:relative}#ppg24 .b177{display:grid;place-items:center;width:28px;height:22px;border:1px solid var(--bd);border-radius:6px;color:#9fc4e8;background:#0d1826;cursor:pointer;flex:none}#ppg24 .b177:hover,#ppg24 .b177:focus-visible{border-color:#ff9a3c;color:#fff}
#ppg24 .m177{width:auto;padding:0 8px;display:flex;align-items:center;gap:6px;font:600 11.5px Inter,system-ui,Arial}#ppg24 .g177{display:flex;gap:4px;margin-left:auto}#ppg24{padding:5px 8px!important}#ppg24>b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
@media(max-width:760px){#ppg24 .a177{display:none}}
@media(min-width:761px){#ppg24{position:sticky}#pp{resize:none!important;scrollbar-gutter:stable;container:pp177/inline-size}body:not(.nopp) #v14z{right:var(--pr177,318px)!important}
 body.min177 #pp{overflow:hidden!important;min-height:0!important;padding-bottom:0!important}body.min177 #pp>:not(#ppg24){display:none!important}
 /* con ancho de sobra los campos se reparten en dos columnas; cada rótulo sigue pegado a su campo */
 @container pp177 (min-width:520px){#pp .phero{max-height:150px;overflow:hidden}#pp .phero .p170{height:140px;width:auto}#pp details.pac>.pb{columns:2;column-gap:18px}#pp details.pac>.pb>*{break-inside:avoid}#pp details.pac>.pb>label{break-after:avoid}#pp details.pac>.pb>:is(.sb65,details,table,textarea){break-inside:avoid}}}
.as177{position:fixed;z-index:41;touch-action:none}#vis177{box-sizing:border-box;position:fixed;z-index:40;display:none;overflow:hidden;color:#eef1f2;background:radial-gradient(circle at 50% 46%,#30363a,#15181a 72%);border:1px solid #2f5f9a;border-right:0;border-radius:12px 0 0 12px;box-shadow:0 12px 34px #000b;font:14px/1.45 Barlow,Inter,system-ui,Arial}
#vis177.on{display:block}#vis177 canvas{position:absolute;inset:0;width:100%;height:100%;background:none;touch-action:none;cursor:grab}#vis177 canvas:active{cursor:grabbing}
#vis177 .t{position:absolute;left:18px;right:14px;top:14px;pointer-events:none}#vis177 h3{margin:0;font:600 26px/1.1 "Barlow Semi Condensed",Barlow,Inter,Arial;overflow-wrap:anywhere}#vis177 .t p{margin:3px 0 0;opacity:.85;font-size:13px}
#vis177 .b{position:absolute;left:14px;right:14px;bottom:14px;display:flex;flex-wrap:wrap;gap:7px;pointer-events:none}#vis177 .b>*{pointer-events:auto}#vis177 :is(button,select,input){font:500 13px Barlow,Inter,Arial;color:inherit;background:#1e2326;border:1px solid #475057;border-radius:6px;min-height:34px;padding:0 10px;max-width:100%}#vis177 button:hover{border-color:#8a979f}
#vis177 .me{position:absolute;left:14px;top:14px;bottom:58px;width:min(320px,calc(100% - 28px));display:flex;flex-direction:column;background:#1e2326;border:1px solid #475057;border-radius:8px;box-shadow:0 10px 30px #0008;z-index:3}#vis177 [hidden]{display:none!important}
#vis177 .ca{display:flex;gap:6px;padding:8px;border-bottom:1px solid #3d474e}#vis177 .ca input{flex:1;min-width:0}#vis177 .li{overflow:auto;flex:1;min-height:0}#vis177 summary{cursor:pointer;padding:9px 12px;font-weight:600;border-bottom:1px solid #30383d}#vis177 summary small{opacity:.65;font-weight:500}
#vis177 .gr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:8px}#vis177 .gr button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 4px;white-space:normal;line-height:1.2;overflow-wrap:anywhere}#vis177 .gr button.on{border-color:#4f8ff7;box-shadow:0 0 0 1px #4f8ff7}#vis177 .gr img{width:74px;height:52px;object-fit:contain}#vis177 .li p{padding:8px 12px;margin:0;opacity:.75;font-size:12.5px}
body.vi177 #pp{border-radius:0 12px 12px 0!important;border-left-color:#3d474e!important}body.vi177 #pp .phero{display:none}body.vi177.ab177 #vis177{border-radius:12px 12px 0 0;border-right:1px solid #2f5f9a}body.vi177.ab177 #pp{border-radius:0 0 12px 12px!important}
${VP}{--v1:#1b2024;--v2:#262d32;--v3:#3d474e;background:var(--v1)!important;color:#eef1f2;font-size:14px;scrollbar-color:#4b565e transparent}
${VP} #ppg24{background:var(--v1);color:#aab6be;border-bottom-color:var(--v3)}
${VP} .phd{margin:10px 0 8px}${VP} .phd>b{font-size:20px;line-height:1.2;font-weight:700;letter-spacing:-.01em}
${VP} .phero{border:0;border-radius:8px;background:radial-gradient(circle at 50% 38%,#46525a,#262d32 78%);margin:0 0 10px}${VP} .phero span{background:transparent;color:#c9d2d7;font-size:12px}
${VP} .r170{background:var(--v2);border:0;border-radius:6px;padding:10px 12px;font-size:13px;line-height:1.7;margin:0 0 12px}
${VP} label{font-size:13px;opacity:.92;margin-top:12px;margin-bottom:5px;color:#dde3e6}
${VP} input:not([type=checkbox]):not([type=radio]):not([type=color]):not([type=range]):not([type=file]),${VP} select,${VP} textarea{background-color:#14181b;border:1px solid var(--v3);border-radius:6px;padding:9px 10px;font-size:14px;color:#f1f4f5}
${VP} input:hover,${VP} select:hover,${VP} textarea:hover{border-color:#64727b}${VP} input:focus,${VP} select:focus,${VP} textarea:focus{outline:2px solid #4f8ff7;outline-offset:0;border-color:transparent}
${VP} .f66>input,${VP} .f74>input,${VP} .u62 select{padding:7px 6px!important;font-size:13px!important}
${VP} .f66>label,${VP} .f74>label{font-size:13px}
${VP} button{border-radius:6px;font-size:13px}${VP} .fc24{padding:9px;font-weight:600;background:#0b57b8;border-color:#0b57b8;color:#fff}${VP} .fc24:hover{background:#1467cf}
${VP} details.pac{border:0;border-top:1px solid var(--v3);border-radius:0;margin:0;background:transparent}
${VP} details.pac>summary{padding:13px 2px;font-size:14.5px;font-weight:700}${VP} details.pac>summary>span:first-child{filter:grayscale(1);opacity:.75;font-size:13px}${VP} details.pac>summary:hover{background:var(--v2)}${VP} details.pac>summary .pn{font-size:12px}
${VP} details.pac>.pb{padding:0 2px 16px}${VP} .sb65{font-size:13.5px;letter-spacing:0;text-transform:none;color:#eef1f2;font-weight:700;border-top:0;margin:18px 0 2px;padding-top:0}
${VP} .pnote,${VP} .hn65,${VP} .hn66,${VP} .op66 p,${VP} small{font-size:12px;opacity:.78}
${VP} .pdrop{border-color:#64727b;border-radius:6px;padding:14px}${VP} .pr64 .b64,${VP} .bt68,${VP} .pv68{background:var(--v2);border-color:var(--v3);border-radius:6px}`;
document.head.appendChild(css);

/* ---------- lugar y tamaño ---------- */
const lim=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v)),MW=()=>M==='visor'?420:280,MH=200;
const zona=()=>{const c=cw.getBoundingClientRect(),h=$('v14hud'),r=h&&h.offsetHeight?h.getBoundingClientRect():null;return{x:c.left+8,y:c.top+8,r:c.right-8,b:Math.min(c.bottom-8,r&&r.top>c.top+c.height*.6?r.top-6:1e9)};};
function marco(){const z=zona(),W=z.r-z.x,H=z.b-z.y;if(EST==='max')return{x:z.x,y:z.y,w:W,h:H};
 let g=G;if(!g){const w=lim((W+16)*.5,MW(),W);g={x:z.r-w,y:z.y,w,h:H};}const w=lim(g.w,MW(),W),h=lim(g.h,MH,innerHeight-60);
 return{x:lim(g.x,z.x+80-w,z.r-80),y:lim(g.y,z.y,innerHeight-90),w,h};}
const fija=(e,o)=>{for(const k in o){const v=typeof o[k]==='number'?Math.round(o[k])+'px':o[k];if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v,'important');}};
let AS=[];
function lugar(){const ok=visible(),vi=ok&&M==='visor'&&uno()&&EST!=='min';document.body.classList.toggle('vi177',vi);document.body.classList.toggle('min177',ok&&EST==='min'&&pc());vis.classList.toggle('on',vi);
 AS.forEach(a=>a.style.display=ok&&pc()&&!EST?'':'none');if(!ok)return;
 if(!pc()){['left','top','right','bottom','width','height','max-height','max-width'].forEach(k=>pp.style.removeProperty(k));document.body.classList.toggle('ab177',false);if(vi&&window.MOVIL){fija(vis,{left:0,top:0,width:pp.getBoundingClientRect().left,height:innerHeight});ver();}else if(vi){const c=cw.getBoundingClientRect(),t=pp.getBoundingClientRect().top;fija(vis,{left:0,top:c.top,width:innerWidth,height:Math.max(160,(t>c.top+100?t:c.bottom)-c.top)});ver();}return;}
 let f=marco(),p=f;if(EST==='min'){const z=zona(),w=Math.min(360,z.r-z.x);f=p={x:lim(f.x+f.w-w,z.x,z.r-w),y:f.y,w,h:34};}
 else if(vi){const ab=f.w<560;document.body.classList.toggle('ab177',ab);let a;if(ab){const h=Math.round(f.h*.42);a={x:f.x,y:f.y,w:f.w,h};p={x:f.x,y:f.y+h,w:f.w,h:f.h-h};}else{const w=Math.round(lim(f.w*.4,290,460));a={x:f.x,y:f.y,w:f.w-w,h:f.h};p={x:f.x+f.w-w,y:f.y,w,h:f.h};}
  fija(vis,{left:a.x,top:a.y,width:a.w,height:a.h});}
 fija(pp,{left:p.x,top:p.y,right:'auto',bottom:'auto',width:p.w,height:p.h,'max-height':'none','max-width':'none'});
 const c=cw.getBoundingClientRect(),d=f.x+f.w>c.right-30&&f.x-c.left>70&&EST!=='min'?c.right-f.x+10:10;fija(document.documentElement,{'--pr177':d});
 const e=7,R=f.x+f.w,B=f.y+f.h;[[f.x-e,f.y+14,e,f.h-28],[R,f.y+14,e,f.h-28],[f.x+14,f.y-e,f.w-28,e],[f.x+14,B,f.w-28,e],[f.x-e,f.y-e,20,e],[R-13,f.y-e,20,e],[f.x-e,B-6,20,13],[R-13,B-6,20,13]].forEach((q,i)=>fija(AS[i],{left:q[0],top:q[1],width:q[2],height:q[3]}));
 if(vi)ver();}
/* bordes y esquinas: izquierda, derecha, arriba, abajo y las cuatro esquinas */
AS=[['ew',-1,0],['ew',1,0],['ns',0,-1],['ns',0,1],['nwse',-1,-1],['nesw',1,-1],['nesw',-1,1],['nwse',1,1]].map(([c,a,b])=>{const d=document.createElement('div');d.className='as177';d.style.cursor=c+'-resize';document.body.appendChild(d);
 arrastre(d,()=>marco(),(f,x,y)=>{const z=zona(),g={...f};if(a>0)g.w=lim(f.w+x,MW(),z.r-f.x);if(a<0){const n=lim(f.w-x,MW(),f.x+f.w-z.x);g.x=f.x+f.w-n;g.w=n;}if(b>0)g.h=lim(f.h+y,MH,innerHeight-52-f.y);if(b<0){const n=lim(f.h-y,MH,f.y+f.h-z.y);g.y=f.y+f.h-n;g.h=n;}G=g;});return d;});
function arrastre(el,ini,mueve,vale){let s=null;el.addEventListener('pointerdown',e=>{if(e.button>0||!pc()||vale&&!vale(e))return;e.preventDefault();e.stopPropagation();s={x:e.clientX,y:e.clientY,f:ini(),id:e.pointerId,mv:0};if(el!==pp)try{el.setPointerCapture(e.pointerId);}catch(_){}},true);
 el.addEventListener('pointermove',e=>{if(!s||e.pointerId!==s.id)return;const x=e.clientX-s.x,y=e.clientY-s.y;if(!s.mv){if(Math.hypot(x,y)<3)return;s.mv=1;/* se captura solo al arrastrar: así el doble clic llega a la franja */try{el.setPointerCapture(e.pointerId);}catch(_){}}mueve(s.f,x,y);lugar();});
 const fin=()=>{if(!s)return;const m=s.mv;s=null;if(m)pon('iso_panel_geo',G);};el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin);}
const asa=e=>e.target.closest&&e.target.closest('#ppg24')&&!e.target.closest('.b177');
arrastre(pp,()=>marco(),(f,x,y)=>{G={...f,x:f.x+x,y:f.y+y};},e=>asa(e)&&!EST);
pp.addEventListener('dblclick',e=>{if(!asa(e)||!pc())return;e.stopPropagation();if(EST){estado('');return;}G=null;pon('iso_panel_geo',null);lugar();},true);

/* ---------- botones de la franja (son <span> para no sumarse a los controles del panel, que otros módulos recorren o bloquean) ---------- */
const ic=d=>`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={cubo:ic('<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 12l8-4.500M12 12v9M12 12L4 7.500"/>'),lista:ic('<path d="M4 6h16M4 12h16M4 18h10"/>'),min:ic('<path d="M5 18h14"/>'),max:ic('<rect x="5" y="5" width="14" height="14" rx="1.500"/>'),res:ic('<rect x="4" y="8" width="12" height="12" rx="1.500"/><path d="M8 8V4h12v12h-4"/>'),x:ic('<path d="M6 6l12 12M18 6L6 18"/>')};
const est1=(b,h,t,on)=>{if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h;}b.title=t;b.setAttribute('aria-label',t);if(on!=null)b.setAttribute('aria-pressed',String(on));};
function rot(){const h=$('ppg24');if(!h)return;const tt=h.querySelector('b'),tx=EST!=='min'?(M==='visor'?'Propiedades':'Panel de edición de propiedades'):obj()?nom(obj(),sel.k)+' · '+(obj().tag||obj().id):'Propiedades';if(tt&&tt.textContent!==tx)tt.textContent=tx;const q=a=>h.querySelector(`[data-b177="${a}"]`);if(!q('modo'))return;
 est1(q('modo'),M==='visor'?IC.lista+'Solo panel':IC.cubo+'Visor 3D',M==='visor'?'Volver al panel de propiedades solo':'Abrir el visor: la pieza en 3D junto a sus propiedades. Los datos son los mismos.',M==='visor');
 est1(q('min'),EST==='min'?IC.res:IC.min,EST==='min'?'Restaurar el panel':'Minimizar el panel');est1(q('max'),EST==='max'?IC.res:IC.max,EST==='max'?'Restaurar el tamaño':'Maximizar el panel');est1(q('x'),IC.x,'Cerrar el panel (Esc)');}
function estado(v){EST=v;rot();lugar();}
function accion(a){if(a==='modo')poner(M==='visor'?'clasico':'visor');else if(a==='x'){EST='';const x=$('x24');if(x)x.click();else{sel=null;ms=[];panel();draw();}}else estado(EST===a?'':a);}
function boton(){const h=$('ppg24');if(!h||h.querySelector('.b177'))return;h.title='Arrastra para mover el panel; ajusta su tamaño desde los bordes. Doble clic: posición y tamaño iniciales';h.querySelectorAll(':scope>span').forEach(s=>s.remove());
 const mk=(a,c)=>{const b=document.createElement('span');b.className='b177 '+(c||'a177');b.dataset.b177=a;b.tabIndex=0;b.setAttribute('role','button');['pointerdown','mousedown','dblclick'].forEach(t=>b.addEventListener(t,e=>{e.stopPropagation();e.preventDefault();/* no quita el foco del campo que se esté escribiendo */}));
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();accion(a);});b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();accion(a);}});return b;};
 h.prepend(mk('modo','m177'));const g=document.createElement('div');g.className='g177';g.append(mk('min'),mk('max'),mk('x','c177'));h.append(g);rot();}
function poner(m){M=m==='visor'?'visor':'clasico';try{localStorage.setItem('iso_panel',M);}catch(e){}document.body.classList.toggle('pp177',M==='visor');if(EST==='min')EST='';rot();lugar();}

/* ---------- visor: la pieza del elemento seleccionado ---------- */
const vis=document.createElement('section');vis.id='vis177';vis.setAttribute('aria-label','Pieza en 3D');document.body.appendChild(vis);
vis.innerHTML=`<canvas tabindex="0" aria-label="Pieza en 3D. Flechas para girar, más y menos para acercar."></canvas><div class="t"><h3></h3><p></p></div><div class="me" hidden><div class="ca"><input type="search" placeholder="Buscar en el dibujo" aria-label="Buscar elemento"><button type="button" data-v="cierra" title="Cerrar" aria-label="Cerrar">✕</button></div><div class="li"></div></div>
<div class="b"><button type="button" data-v="menu" aria-expanded="false">Elementos ▴</button><select aria-label="Material de la tubería" title="Material de la tubería"></select><button type="button" data-v="iso">Vista isométrica</button><button type="button" data-v="ir" title="Centrar el dibujo en este elemento">Ver en el dibujo</button></div>`;
const cv3=vis.querySelector('canvas'),c3=cv3.getContext('2d'),H3=vis.querySelector('h3'),PQ=vis.querySelector('.t p'),ME=vis.querySelector('.me'),LI=vis.querySelector('.li'),BU=vis.querySelector('input'),MA=vis.querySelector('.b select');
let ya=Math.PI/4,pi=.6155,z3=1,pend=0,cual='';const R=root.ISO_RENDER,D3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const obj=()=>uno()?(sel.k==='p'?Pi(sel.id):N(sel.id)):null,nom=(o,k)=>{if(k==='p')return'Tubería';try{return ELEMICO.nombre(o,'n')||TY[o.type]||o.type;}catch(e){return TY[o.type]||o.type;}};
const ver=()=>{pend=pend||requestAnimationFrame(pinta);};
function pinta(){pend=0;const o=obj(),W=cv3.clientWidth,h=cv3.clientHeight;if(!o||!W||!vis.classList.contains('on'))return;const d=Math.min(root.devicePixelRatio||1,2);if(cv3.width!==Math.round(W*d)||cv3.height!==Math.round(h*d)){cv3.width=Math.round(W*d);cv3.height=Math.round(h*d);}
 c3.setTransform(d,0,0,d,0,0);c3.clearRect(0,0,W,h);const id=sel.k+sel.id;if(id!==cual){cual=id;z3=1;}
 const t=nom(o,sel.k)+' · '+(o.tag||o.id);if(H3.textContent!==t)H3.textContent=t;let m=matchMedia('(pointer:coarse)').matches?'Arrastra para girar, pellizca para acercar.':'Arrastra para girar, rueda para acercar.';
 try{if(!R||!R.iniciar())throw 0;const q=QUEES170(o,sel.k),p=R.piezaSola(q.t,q.sp,q.mat,q.op);if(!p)throw 1;const S0=Math.sin(ya),C=Math.cos(ya),s=Math.sin(pi),k=Math.cos(pi),cam=R.camara([C,S0*s,0,-k,-S0,C*s]),a=R.malla(p.k,p.f),ce=[0,1,2].map(i=>(a.mn[i]+a.mx[i])/2),rad=Math.hypot(...[0,1,2].map(i=>(a.mx[i]-a.mn[i])/2)),kk=Math.min(W*.5,Math.max(60,h-130)*.5)/rad*z3,u={...p,u:[1,0,0],up:[0,1,0],w:[0,0,1],kk,ax:1},s0=R.ss;
  R.ss=d*1.5;try{R.pintar([u],cam);R.pegar(c3,u,W/2-D3(cam.r0,ce)*kk,h/2+D3(cam.up,ce)*kk);}finally{R.ss=s0;}}
 catch(e){m=e===0?'Este equipo no puede mostrar la pieza en 3D ahora mismo. Las propiedades funcionan igual.':'Este elemento no tiene pieza en 3D.';if(e!==0&&e!==1)API.error=e.message;}
 if(PQ.textContent!==m)PQ.textContent=m;
 const f=pp.querySelector('[data-k="mat"]');MA.hidden=!f||f.style.display==='none'||f.disabled;if(!MA.hidden){const h2=f.innerHTML;if(MA.dataset.h!==h2){MA.dataset.h=h2;MA.innerHTML=h2;}if(MA.value!==f.value)MA.value=f.value;}}
/* el material se cambia en el campo del panel, para que pase por el mismo camino de siempre */
MA.onchange=()=>{const f=pp.querySelector('[data-k="mat"]');if(!f)return;try{hs();}catch(e){}f.value=MA.value;f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}));ver();};
const giro=(x,y)=>{ya-=x*.008;pi=Math.max(-.3,Math.min(1.45,pi+y*.008));ver();},zoom=f=>{z3=Math.max(.5,Math.min(4,z3*f));ver();},P3=new Map();
cv3.onpointerdown=e=>{try{cv3.setPointerCapture(e.pointerId);}catch(_){}P3.set(e.pointerId,[e.clientX,e.clientY]);};cv3.onpointerup=cv3.onpointercancel=e=>P3.delete(e.pointerId);
cv3.onpointermove=e=>{const a=P3.get(e.pointerId);if(!a)return;const b=[e.clientX,e.clientY];if(P3.size===1)giro(b[0]-a[0],b[1]-a[1]);else{const o=[...P3].find(q=>q[0]!==e.pointerId)[1],D=q=>Math.hypot(q[0]-o[0],q[1]-o[1])||1;zoom(D(b)/D(a));}P3.set(e.pointerId,b);};
cv3.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012));},{passive:false});cv3.addEventListener('contextmenu',e=>e.preventDefault());
cv3.addEventListener('keydown',e=>{const k={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(k)giro(...k);else if(e.key==='+')zoom(1.1);else if(e.key==='-')zoom(.9);else return;e.preventDefault();e.stopPropagation();});
/* ---------- lista de elementos del plano ---------- */
const nor=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let GR=[];const TOPE=60;
function lista(){const q=nor(BU.value.trim()),m=new Map();const mete=(k,o)=>{const n=nom(o,k),t=o.tag||o.id;if(q&&!nor(n+' '+t+' '+(o.mat||'')).includes(q))return;(m.get(n)||m.set(n,[]).get(n)).push({k,id:o.id,t});};
 S.nodes.forEach(o=>{if(!(root.CAPOFF&&CAPOFF(o)))mete('n',o);});S.pipes.forEach(o=>{if(!(root.CAPOFF&&CAPOFF(o)))mete('p',o);});GR=[...m].sort((a,b)=>a[0].localeCompare(b[0],'es'));const o=obj(),mio=o&&nom(o,sel.k);
 LI.innerHTML=GR.map(([n,L],i)=>`<details data-g="${i}"${n===mio||q&&GR.length<4?' open':''}><summary>${X(n)} <small>${L.length}</small></summary><div class="gr"></div></details>`).join('')||'<p>Ningún elemento coincide con la búsqueda.</p>';LI.querySelectorAll('details').forEach(d=>{if(d.open)llena(d);});}
function llena(d){const g=d.querySelector('.gr');if(g.dataset.ok)return;g.dataset.ok=1;const L=GR[+d.dataset.g][1];g.innerHTML=L.slice(0,TOPE).map(x=>{let h='';try{h=ELEMICO.svgFor(x.k==='p'?Pi(x.id):N(x.id),x.k);}catch(e){}const u=(/<img[^>]*src="([^"]+)"/.exec(h)||[])[1];return`<button type="button" data-k3="${x.k}" data-id="${X(x.id)}"${sel&&sel.k===x.k&&sel.id===x.id?' class="on"':''}>${u?`<img alt="" src="${u}">`:''}${X(x.t)}</button>`;}).join('');if(L.length>TOPE)g.insertAdjacentHTML('afterend',`<p>Se muestran ${TOPE} de ${L.length}. Escribe en el buscador para encontrar los demás.</p>`);}
LI.addEventListener('toggle',e=>{if(e.target.open)llena(e.target);},true);BU.oninput=lista;BU.addEventListener('keydown',e=>e.stopPropagation());
const menu=v=>{ME.hidden=!v;vis.querySelector('[data-v="menu"]').setAttribute('aria-expanded',String(v));if(v)lista();};
vis.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ME.hidden){e.stopPropagation();e.preventDefault();menu(false);}});
vis.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;if(v==='menu')menu(ME.hidden);else if(v==='cierra')menu(false);else if(v==='iso'){ya=Math.PI/4;pi=.6155;z3=1;ver();}
 else if(v==='ir'){const o=obj();if(o){try{V26buscar.ir({k:sel.k,id:o.id,tag:o.tag||o.id,tipo:nom(o,sel.k)});}catch(x){}libre(true);}}
 else if(b.dataset.k3){sel={k:b.dataset.k3,id:b.dataset.id};const n=b.dataset.k3==='p'?S.pipes:S.nodes,o=n.find(x=>String(x.id)===b.dataset.id);if(o)sel.id=o.id;ms=[];panel();draw();menu(false);}});

/* al abrirse el panel sobre el elemento recién elegido, el dibujo se corre lo justo para que siga a la vista */
function libre(ya2){if(!pc()||!visible()||EST==='min'||!uno())return;const o=obj();if(!o)return;let q;if(sel.k==='n')q=P(o.x,o.y,o.z);else{const a=N(o.a),b=N(o.b);if(!a||!b)return;q=P((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);}
 const k=cv.getBoundingClientRect(),e=cv.width/k.width,f=marco(),x=(f.x-k.left)*e,x2=(f.x+f.w-k.left)*e,y=(f.y-k.top)*e,y2=(f.y+f.h-k.top)*e;if(EST==='max'||q[0]<x-24||q[0]>x2+24||q[1]<y||q[1]>y2)return;
 const iz=x,de=cv.width-x2;if(Math.max(iz,de)<160)return;V.ox+=(iz>=de?iz*(ya2?.5:.72):x2+de*(ya2?.5:.28))-q[0];draw();}
let abierto=false,baja=false;addEventListener('pointerdown',e=>{baja=e.target===cv;},true);
function mira(){const v=visible();if(v===abierto)return;abierto=v;if(!v&&EST==='min')EST='';lugar();if(v){const f=()=>{if(!baja)libre();};if(baja)addEventListener('pointerup',()=>{baja=false;setTimeout(f,30);},{once:true});}}
new MutationObserver(()=>{mira();lugar();}).observe(document.body,{attributes:true,attributeFilter:['class']});

{const p0=panel;panel=function(){const r=p0.apply(this,arguments);try{boton();rot();lugar();}catch(e){API.error=e.message;}return r;};}
{const d0=draw;draw=function(){const r=d0.apply(this,arguments);if(!snapF&&vis.classList.contains('on'))ver();return r;};}
new MutationObserver(()=>{boton();}).observe(pp,{childList:true});addEventListener('resize',()=>lugar());new ResizeObserver(()=>lugar()).observe(cw);
const API=root.PANEL177={error:null,modo:()=>M,poner,lugar,marco,estado:v=>v===undefined?EST:estado(v)};
document.body.classList.toggle('pp177',M==='visor');boton();lugar();
})(window);
