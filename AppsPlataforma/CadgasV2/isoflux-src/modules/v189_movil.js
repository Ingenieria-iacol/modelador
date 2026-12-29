/* v189 · Isoflux en el teléfono (V45.4; 45.6: Psinapsis con la misma ventana del PC)
   Solo actúa si window.MOVIL (cabecera de iso_base: pantalla táctil con lado corto de 600 px o menos). Todo el estilo cuelga de html.movil,
   así que computador y tableta no cambian.
   · Vertical: un aviso cubre la pantalla y pide girar. En Android el botón la pone horizontal y completa; iPhone no lo permite desde la página.
   · Horizontal: el dibujo ocupa toda la pantalla. La cinta (#tb) es el cajón izquierdo; cubo, zoom y barra inferior van al derecho (#vd189).
     Se mueven los MISMOS nodos, con su id y sus eventos.
   · Lectura (por defecto) o Edición, recordado en iso_movil_modo. En lectura un dedo desplaza (ver V29 en iso_base) y el panel queda bloqueado. */
(function(root){
'use strict';
const D=document,H=D.documentElement,$=i=>D.getElementById(i);
if(!root.MOVIL){H.classList.remove('movil');return;}
const B=D.body,tb=$('tb'),cw=$('cw'),pp=$('pp');if(!tb||!cw||!pp)return;
const solo=typeof RO!=='undefined'&&RO,el=(t,id,h)=>{const e=D.createElement(t);if(id)e.id=id;if(h!=null)e.innerHTML=h;return e;};
const svg=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={menu:svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),vista:svg('<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 12l8-4.500M12 12v9M12 12L4 7.500"/>'),izq:svg('<path d="M15 5l-7 7 7 7"/>'),der:svg('<path d="M9 5l7 7-7 7"/>')};

const M='html.movil',css=el('style');css.textContent=`${M}{--tbh:0px!important;--li:env(safe-area-inset-left,0px);--ld:env(safe-area-inset-right,0px);--cz:calc(212px + var(--li));--cd:calc(186px + var(--ld));overscroll-behavior:none}
${M} body{overscroll-behavior:none;-webkit-text-size-adjust:100%}
${M} body #cw,${M} body.nopp #cw{inset:0!important}
${M} #ft,${M} body #cw>#pal43 .band,${M} body #cw>#pal43 .rh24,${M} #x24,${M} #bfs50,${M} .hb131sep{display:none!important}
/* cajón izquierdo: la cinta. Se corre con left, no con transform: los menús son fijos y se ubican contra la pantalla */
${M} body #tb{left:calc(-10px - var(--cz))!important;right:auto!important;top:0!important;bottom:0!important;width:var(--cz);box-sizing:border-box;z-index:47;flex-direction:column;flex-wrap:nowrap!important;align-items:stretch;gap:5px!important;padding:8px 8px 8px calc(8px + var(--li))!important;overflow:hidden auto;visibility:hidden;border-right:1px solid #2f5f9a;border-bottom:0;box-shadow:8px 0 30px #000a;transition:left .18s ease-out,visibility 0s .18s}
${M} body.mi189 #tb{left:0!important;visibility:visible;transition:left .18s ease-out}
${M} #tb>*{flex:none!important;margin:0!important;order:3!important}
${M} #tb>.sp{display:none!important}
${M} #tb>.brand{order:1!important;padding:0!important}${M} #tb>.brand img{height:34px!important;width:34px}
${M} #tb>#mo189{order:1!important}${M} #tb>details.ac{order:2!important;width:100%!important}
${M} #tb>details.ac>summary{display:flex!important;align-items:center;box-sizing:border-box;width:100%;min-height:38px;padding:6px 10px!important;font-size:14px!important;gap:8px!important}
${M} #tb>button{width:100%!important;min-height:38px;display:flex;align-items:center;gap:8px;padding:6px 10px!important;font-size:14px;text-align:left}${M} #tb>button[style*="display: none"]{display:none!important}
${M} #tb>button[data-r189]::after{content:attr(data-r189);font-size:14px;font-weight:600}
${M} #tb>#bps79 .n172{position:static!important;order:3;margin-left:auto}
${M} body #tb>details.ac>.pl{position:fixed!important;left:calc(var(--cz) + 6px)!important;right:auto!important;top:6px!important;bottom:auto!important;width:min(480px,calc(100vw - var(--cz) - var(--ld) - 14px))!important;max-width:none!important;max-height:calc(100% - 12px)!important;resize:none;box-sizing:border-box}
${M} #tb .plh{cursor:default}${M} #tb .plh .plp{display:none}${M} #tb .plh .plx{min-width:40px;min-height:32px;font-size:15px}
${M} #tb .pl button,${M} #tb .pl summary{min-height:36px}${M} #tb .d185{grid-template-columns:minmax(0,1fr)}${M} #tb .d185>span{justify-content:flex-start}
${M} body #tb>#ptabs{order:4!important;position:static!important;height:auto!important;width:100%!important;padding:6px 0 0!important;flex-direction:column;align-items:stretch;gap:4px;overflow:visible;border-top:1px solid var(--bd)}
${M} body #tb>#ptabs .pt{height:auto!important;min-height:36px;max-width:none;margin:0!important;border:1px solid #2a3850!important;border-radius:8px!important}${M} body #tb>#ptabs .pt>span{flex:1}
${M} body #tb>#ptabs .pt.on{border-color:#2f6fcf!important;grid-template-rows:auto auto;padding:5px 6px!important}${M} #tb>#ptabs .pt.on::after{display:none}
${M} #ptabs .pt.on>.mo59{margin-top:4px;gap:3px}${M} #ptabs .mo59 button{height:32px;line-height:30px;font-size:15px;background:#0d1826;opacity:.6}${M} #ptabs .mo59 button.on{opacity:1;background:#1c3b66}
${M} body #tb>#ptabs .pa{width:100%;height:34px;margin:0}
${M} #tb>#pi189{order:5!important;display:flex;flex-direction:column;gap:4px;font-size:11.5px;line-height:1.35;color:#9fc4e8;border-top:1px solid var(--bd);padding-top:6px}
${M} #pi189>*{position:static!important;transform:none!important;width:auto!important;height:auto!important;max-width:none!important;white-space:normal!important;border:0!important;background:none!important;padding:0!important;font-size:11.5px!important}
${M} #pi189>#sgcchip{border:1px solid #3d8bff88!important;border-radius:8px;padding:6px 8px!important}
#mo189{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--bd);border-radius:9px;overflow:hidden}#mo189 button{border:0;border-radius:0;min-height:38px;padding:4px;font-size:13px}
/* cajón derecho: la vista */
#vd189{position:fixed;right:calc(-10px - var(--cd));top:0;bottom:0;width:var(--cd);box-sizing:border-box;z-index:36;display:flex;flex-direction:column;gap:8px;padding:8px calc(8px + var(--ld)) 8px 8px;overflow:hidden auto;visibility:hidden;background:rgba(13,17,25,.94);border-left:1px solid #2f5f9a;box-shadow:-8px 0 30px #000a;transition:right .18s ease-out,visibility 0s .18s}
body.md189 #vd189{right:0;visibility:visible;transition:right .18s ease-out}#vd189>*{flex:none}
${M} #vd189 #cubo175{position:relative!important;inset:auto!important;margin:0 auto;opacity:1}${M} #vd189 #cubo175 .b{opacity:1}${M} #vd189 #cubo175 .b button{width:38px;height:34px}
${M} body #vd189 #v14z{position:static!important;display:grid!important;grid-template-columns:repeat(4,1fr);gap:5px;max-height:none!important;width:auto}${M} #vd189 #v14z .v22sep{display:none}
${M} body #vd189 #v14z>button:not([style*="display: none"]){width:100%!important;height:38px!important;padding:0!important;display:grid;place-items:center}
${M} body #vd189 #v14hud{position:static!important;flex-wrap:wrap;gap:6px;padding:7px;font-size:12px}${M} #vd189 #v14hud input[type=number]{width:52px;min-height:30px}${M} #vd189 #hudbar131{flex-wrap:wrap;gap:5px}
${M} #vd189 #v14hud select{max-width:100%}${M} #vd189 #v14hud>*{max-width:100%;flex-wrap:wrap}${M} #vd189 #v14hud button{min-width:38px;height:34px}
/* pestañas que abren y ocultan los cajones */
.pe189{position:fixed;top:50%;z-index:48;width:34px;height:74px;margin-top:-37px;padding:0;display:grid;place-items:center;color:#cfe4ff;background:rgba(16,28,46,.92);border:1px solid #2f6fcf;touch-action:manipulation;transition:left .18s ease-out,right .18s ease-out}
.pe189::before{content:'';position:absolute;inset:-6px -10px}
#pi_189{left:var(--li);border-left:0;border-radius:0 12px 12px 0}body.mi189 #pi_189{left:var(--cz)}#pd_189{right:var(--ld);border-right:0;border-radius:12px 0 0 12px;z-index:37}body.md189 #pd_189{right:var(--cd)}
body.mi189:has(#tb>details.ac[open]) #pi_189,${M} body:not(.nopp) #pd_189,body.palopen .pe189{display:none}
/* propiedades, Psinapsis y demás */
${M} body #pp{left:auto!important;right:0!important;top:0!important;bottom:0!important;width:calc(min(330px,46vw) + var(--ld))!important;height:auto!important;max-height:none!important;border-radius:0!important;border-width:0 0 0 1px!important;padding-right:calc(10px + var(--ld))!important;z-index:40;resize:none!important}
${M} #ppg24 .a177{display:none!important}${M} #ppg24 .b177{min-width:38px;height:32px}${M} body.vi177 #vis177{border-radius:0;border-width:0 1px 0 0;box-sizing:border-box;padding-left:var(--li)}
${M} #pp input,${M} #pp select,${M} #pp textarea,${M} #ps79 input{font-size:16px!important}
${M} body.le189 #pp :disabled{opacity:1;color:var(--tx);background:none!important;border-color:transparent!important;-webkit-appearance:none;appearance:none;padding-left:0!important;resize:none}${M} body.le189 #pp input[type=checkbox]:disabled,${M} body.le189 #pp input[type=radio]:disabled{-webkit-appearance:auto;appearance:auto}${M} body.le189 #pp button:disabled,${M} body.le189 #pp .ed,${M} body.le189 #pp .pdrop,${M} body.le189 #pp input[type=file]{display:none!important}
${M} body.le189 #tb>#c185edi,${M} body.le189 #tb>#bpa189,${M} body.le189 #tb>#bu,${M} body.le189 #fm,${M} body.le189 #menu178,${M} body.le189 #tb>#ptabs .pa,${M} body.le189 #tb>#ptabs .pt>b,${M} body.le189 #bvoz61,${M} body.le189 #dib173{display:none!important}
${M} #ps79:not(.open){display:none!important}
/* la misma ventana del PC, a toda la pantalla: Sofía, conversación y dibujo */
${M} body.sa183 .pe189{display:none}${M} body.sa183 #ps79{border:0;border-radius:0;box-shadow:none;padding:0 var(--ld) 0 var(--li);grid-template-columns:minmax(0,22%) minmax(0,1fr) minmax(0,38%)}
${M} body.sa183.gr184 #ps79{grid-template-columns:0 minmax(0,38%) minmax(0,1fr)!important}${M} body.sa183.vivo186 #ps79{grid-template-columns:minmax(0,38%) 0 minmax(0,1fr)}${M} body.sa183.vivo186.it186 #ps79{grid-template-columns:minmax(0,32%) minmax(0,32%) minmax(0,1fr)}
${M} .r183,${M} .c183 [data-w=min],${M} .c183 [data-w=max],${M} #la180{display:none!important}
${M} body.sa183 #ps79 .hd{padding:3px 8px;gap:6px;cursor:default}${M} body.sa183 #ps79 .hd .cara180{width:30px;height:30px}${M} #ps79 .hd .n180 span{display:none}${M} #ps79 .hd button{min-width:38px;height:32px}
${M} #ps79 .n182{padding:3px 6px 0}${M} body.sa183 #ps79 .chips{flex-wrap:nowrap;overflow-x:auto;padding-top:5px;padding-bottom:0}${M} #ps79 .chips>*{flex:none}${M} body.sa183 #ps79 .bar{margin:5px 6px}${M} #ps79 #ps79h{display:none}
${M} body.sa183 #ps79 .n182{gap:0}${M} body.sa183 #ps79 .n182 button{font-size:clamp(9.5px,1.42vw,12.5px);padding:7px 1px}${M} body.sa183.vivo186 #ps79 .n182 button{font-size:clamp(8px,1.12vw,10.5px)}
${M} body.sa183 #av172 summary{padding:5px 10px;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}${M} body.sa183 #ps79 #bo186 button{font-size:11.5px;padding:6px 8px}${M} #so183 .p{padding:30px 8px 8px;gap:6px}${M} #so183 .p p{font-size:12.5px;line-height:1.35;-webkit-line-clamp:4}
/* visor: la barra de abajo en una sola línea que se desliza y un cubo más pequeño */
${M} body.sa183 #vi180 .h184{flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;scrollbar-width:none;padding:4px 6px}${M} #vi180 .h184>*{flex:none}${M} #vi180 .h184 button{width:32px;height:30px}${M} body.sa183 #vi180 .c184{width:74px;height:74px;top:28px}${M} body.sa183 #vi180 .z184 button{width:32px;height:32px}${M} body.sa183 #vi180 .r184{width:58px;height:58px}
${M} #simp button{min-height:30px}
/* con el teclado abierto quedan la conversación y la caja para escribir */
${M} body.te189.sa183 #ps79 :is(.hd,.n182,#av172,.chips,#bo186){display:none!important}
${M} #con59{left:50%!important;right:auto!important;top:6px!important;width:auto!important;transform:translateX(-50%);max-width:44vw}
${M} .v99b,${M} #v29hint{top:10px!important}
/* girar el teléfono */
#gi189{position:fixed;inset:0;z-index:2147483000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:28px;box-sizing:border-box;text-align:center;color:#eaf3ff;background:radial-gradient(circle at 50% 38%,#16243a,#080b10 72%);touch-action:none}
#gi189 svg{width:104px;height:104px;color:#8fc9ff}#gi189 svg g{transform-origin:60px 60px;animation:gi189 2.6s ease-in-out infinite}@keyframes gi189{0%,20%{transform:rotate(0)}55%,85%{transform:rotate(-90deg)}100%{transform:rotate(0)}}@media(prefers-reduced-motion:reduce){#gi189 svg g{animation:none;transform:rotate(-90deg)}}
#gi189 b{font-size:21px;line-height:1.25}#gi189 p{margin:0;max-width:300px;font-size:15px;line-height:1.45;color:#b9cde3}#gi189 button{min-height:48px;padding:0 24px;font-size:16px;border-radius:12px;color:#fff;background:#1d5fd8;border-color:#4f8ff7}
@media(orientation:portrait){${M} #gi189{display:flex}}`;D.head.appendChild(css);
H.classList.add('movil');

/* ---------- girar ---------- */
const puede=!!(H.requestFullscreen&&root.screen&&screen.orientation&&screen.orientation.lock);
const gi=el('div','gi189',`<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g><rect x="38" y="18" width="44" height="84" rx="8"/><path d="M55 91h10"/></g></svg><b>Gira el teléfono</b><p>Isoflux se usa con la pantalla horizontal.</p>${puede?'<button type="button">Poner en horizontal</button>':''}<p class="n">Si no gira, quita el bloqueo de rotación del teléfono.</p>`);gi.setAttribute('role','alertdialog');B.appendChild(gi);
async function completa(){try{if(!D.fullscreenElement)await H.requestFullscreen({navigationUI:'hide'});}catch(e){}try{await screen.orientation.lock('landscape');return true;}catch(e){return false;}}
if(puede)gi.querySelector('button').onclick=async()=>{if(!await completa())gi.querySelector('.n').textContent='Este navegador no deja girarla desde aquí. Quita el bloqueo de rotación y gira el teléfono.';};
/* al quedar horizontal por primera vez, todo el dibujo a la vista */
const hz=matchMedia('(orientation:landscape)');let visto=hz.matches;
hz.addEventListener('change',()=>setTimeout(()=>{try{rs();if(hz.matches&&!visto){visto=true;if(S.nodes.length)D.querySelector('[data-v14=zfit]').click();}}catch(e){}},200));

/* ---------- cajones ---------- */
const izq=v=>{B.classList.toggle('mi189',v);if(!v)tb.querySelectorAll(':scope>details[open]').forEach(d=>{d.open=false;});if(v)B.classList.remove('md189');pinta();};
const der=v=>{B.classList.toggle('md189',v);if(v&&B.classList.contains('mi189'))izq(false);pinta();};
const pes=(id,f)=>{const b=el('button',id);b.type='button';b.className='pe189';b.onclick=e=>{e.stopPropagation();f();};B.appendChild(b);return b;};
const pI=pes('pi_189',()=>izq(!B.classList.contains('mi189'))),pD=pes('pd_189',()=>der(!B.classList.contains('md189')));
function pinta(){[[pI,'mi189','los menús',I.menu,I.izq],[pD,'md189','los controles de la vista',I.vista,I.der]].forEach(([b,c,t,a,z])=>{const o=B.classList.contains(c);b.innerHTML=o?z:a;b.setAttribute('aria-expanded',o);b.title=(o?'Ocultar ':'Mostrar ')+t;b.setAttribute('aria-label',b.title);});}
const vd=el('div','vd189');B.appendChild(vd);const pie=el('div','pi189');tb.appendChild(pie);
function junta(){['cubo175','v14z','v14hud'].forEach(i=>{const e=$(i);if(e&&e.parentNode!==vd)vd.appendChild(e);});['sgcchip','autopill','sb'].forEach(i=>{const e=$(i);if(e&&e.parentNode!==pie)pie.appendChild(e);});
 /* los botones que arriba eran solo un ícono llevan su nombre */
 [['bu','Deshacer'],['bsv','Guardar'],['bcw48t','Coworking'],['bps79','Psinapsis'],['bar189','Isoflux AR']].forEach(([i,t])=>{const e=$(i);if(e&&e.dataset.r189!==t)e.dataset.r189=t;});
 const P=$('pal43');if(P&&!$('bpa189')&&!solo){const b=el('button','bpa189','🎨');b.type='button';b.dataset.r189='Paleta';b.title='Paleta del diseñador: componentes para agregar al dibujo';b.onclick=()=>{izq(false);P.querySelector('.band').click();};tb.appendChild(b);}
 const ar=D.querySelector('#pal43 .ar167');if(ar&&!$('bar189')){const b=el('button','bar189','📱');b.type='button';b.title=ar.title;b.onclick=()=>ar.click();tb.appendChild(b);}
 if(puede&&!$('bpc189')){const b=el('button','bpc189','⛶');b.type='button';b.dataset.r189='Pantalla completa';b.title='Usar toda la pantalla del teléfono';b.onclick=()=>{izq(false);if(D.fullscreenElement)D.exitFullscreen();else completa();};tb.appendChild(b);}}
/* elegir una orden oculta el cajón; las hojas, sus interruptores y el modo no */
tb.addEventListener('click',e=>{const b=e.target.closest('button,summary,.brand,#sgcchip');if(!b||b.closest('.plh,#mo189,#ptabs')||b.matches('details.ac:not(#captab)>summary,details.acc>summary'))return;setTimeout(()=>{if(!tb.querySelector(':scope>details[open]'))izq(false);},160);});
cv.addEventListener('pointerdown',()=>{if(B.classList.contains('mi189'))izq(false);},true);

/* ---------- teclado: Psinapsis se ajusta al espacio que deja ---------- */
if(root.SOFIA180&&root.visualViewport){let q=0;const f=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;if(!B.classList.contains('sa183'))return;const A=root.SOFIA180,t=A.marco().teclado&&!!D.activeElement&&D.activeElement.id==='ps79i';
 if(B.classList.contains('te189')!==t){B.classList.toggle('te189',t);const m=D.querySelector('#ps79 .msgs');if(m)setTimeout(()=>{m.scrollTop=m.scrollHeight;},60);}A.mide();A.repinta();});};new Set([root.visualViewport,A0()]).forEach(v=>{if(v){v.addEventListener('resize',f);v.addEventListener('scroll',f);}});D.addEventListener('focusin',f);D.addEventListener('focusout',()=>setTimeout(f,60));function A0(){return root.SOFIA180.marco().v;}}

/* ---------- lectura y edición ---------- */
let LE=!solo;try{if(localStorage.getItem('iso_movil_modo')==='edicion')LE=false;}catch(e){}
const mo=el('div','mo189','<button type="button" data-m="1">👁 Lectura</button><button type="button" data-m="">✏️ Edición</button>');if(!solo)tb.appendChild(mo);
/* en lectura solo quedan activos: cerrar el panel, abrir el mapa y copiar la coordenada */
function bloquea(){if(!LE)return;pp.querySelectorAll('input,select,textarea,button').forEach(x=>{if(!x.disabled&&!/^(pgmap|pgcp|x24)$/.test(x.id))x.disabled=true;});pp.querySelectorAll('[contenteditable=true]').forEach(x=>{x.contentEditable='false';});}
function modo(v,av){LE=v;B.classList.toggle('le189',v);mo.querySelectorAll('button').forEach(b=>{const o=!!b.dataset.m===v;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o);});
 if(!av)return;try{localStorage.setItem('iso_movil_modo',v?'lectura':'edicion');}catch(e){}
 if(v){start=null;end=null;if(root.DIBPS)DIBPS.modo(false);const s=$('bsel59');if(s&&tool!=='sel')s.click();}panel();draw();try{bgToast(v?'Modo lectura: un dedo mueve el dibujo y un toque muestra los datos.':'Modo edición: un toque o un arrastre puede cambiar el dibujo.');}catch(e){}}
mo.addEventListener('click',e=>{const b=e.target.closest('button');if(b)modo(!!b.dataset.m,true);});
new MutationObserver(bloquea).observe(pp,{childList:true,subtree:true});
/* en lectura no hay menú contextual al dejar el dedo ni borrado con teclado */
addEventListener('contextmenu',e=>{if(LE&&e.target===cv){e.preventDefault();e.stopImmediatePropagation();}},true);
addEventListener('keydown',e=>{if(LE&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&(/^(Delete|Backspace)$/.test(e.key)||(e.ctrlKey||e.metaKey)&&/^[zxv]$/i.test(e.key)))e.stopImmediatePropagation();},true);

/* ---------- al abrir las propiedades, la pieza elegida queda a la vista ---------- */
let ab=!B.classList.contains('nopp');new MutationObserver(()=>{const a=!B.classList.contains('nopp');if(a===ab)return;ab=a;if(!a)return;B.classList.remove('md189');pinta();setTimeout(()=>{if(B.classList.contains('nopp')||!sel||sel.k==='a')return;const o=so();if(!o)return;let q;if(sel.k==='n')q=P(o.x,o.y,o.z);else{const a=N(o.a),b=N(o.b);if(!a||!b)return;q=P((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);}
 const x=pp.getBoundingClientRect().left;if(q[0]>x-30){V.ox+=x*.6-q[0];draw();}},60);}).observe(B,{attributes:true,attributeFilter:['class']});

/* las órdenes de dibujo a Psinapsis esperan a que se pase a edición */
if(root.PS79&&root.DIBPS){const a0=PS79.antes;PS79.antes=t=>{const o=LE&&DIBPS.orden(t);return o&&o.length?{h:'<p>Estás en modo lectura y esa orden cambia el dibujo. Pasa a edición y repítela.</p>',a:[PS79.btn('✏️ Pasar a edición',()=>modo(false,true))]}:a0?a0(t):null;};}

root.MOVIL189={lectura:()=>LE,modo:v=>modo(v,true),izq,der,completa};
modo(LE,false);bloquea();junta();pinta();let k=0;const iv=setInterval(()=>{junta();if(++k>40)clearInterval(iv);},500);setTimeout(()=>{try{rs();}catch(e){}},60);
})(window);
