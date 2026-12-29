/* v189 · Isoflux en el teléfono (V45.4; 45.6: Psinapsis con la misma ventana del PC; 45.8: un botón por grupo, cubo flotante y cruz de control)
   Solo actúa si window.MOVIL (cabecera de iso_base: pantalla táctil con lado corto de 600 px o menos). Todo el estilo cuelga de html.movil,
   así que computador y tableta no cambian.
   · Vertical: un aviso cubre la pantalla y pide girar. En Android el botón la pone horizontal y completa; iPhone no lo permite desde la página.
   · Horizontal: el dibujo ocupa toda la pantalla. La cinta (#tb) es el lado izquierdo; las barras de la vista van al derecho (#rd189 y #vd189) y el cubo flota (#fc189).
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

const M='html.movil',css=el('style');css.textContent=`${M}{--tbh:0px!important;--li:env(safe-area-inset-left,0px);--ld:env(safe-area-inset-right,0px);--cz:calc(142px + var(--li));--cd:calc(122px + var(--ld));overscroll-behavior:none}
${M} body{overscroll-behavior:none;-webkit-text-size-adjust:100%}
${M} body #cw,${M} body.nopp #cw{inset:0!important}
${M} #ft,${M} body #cw>#pal43 .band,${M} body #cw>#pal43 .rh24,${M} #x24,${M} #bfs50,${M} .hb131sep{display:none!important}
/* cajón izquierdo: un botón por grupo, uno sobre otro y sin desplazarse; cada uno abre solo lo suyo al lado.
   Se corre con left, no con transform: los menús son fijos y se ubican contra la pantalla */
${M} body #tb{left:calc(-10px - var(--cz))!important;right:auto!important;top:0!important;bottom:0!important;width:var(--cz);box-sizing:border-box;z-index:47;flex-direction:column;flex-wrap:nowrap!important;align-items:stretch;gap:4px!important;padding:6px 6px 6px calc(6px + var(--li))!important;overflow:hidden!important;visibility:hidden;border-right:1px solid #2f5f9a;border-bottom:0;box-shadow:8px 0 30px #000a;transition:left .18s ease-out,visibility 0s .18s}
${M} body.mi189 #tb{left:0!important;visibility:visible;transition:left .18s ease-out}
${M} #tb>*{margin:0!important;order:3!important}${M} #tb>:not(details.ac):not(#mo189):not(#ptabs){display:none!important}
${M} #tb>#mo189{order:1!important;flex:1 1 0;max-height:46px;min-height:0}
${M} #tb>details.ac{order:2!important;flex:1 1 0;max-height:46px;min-height:0;width:100%!important}${M} #tb>#ms189{order:4!important}
${M} #tb>details.ac>summary{display:flex!important;align-items:center;box-sizing:border-box;width:100%;height:100%;min-height:0;padding:0 8px!important;font-size:13.5px!important;gap:7px!important;overflow:hidden;white-space:nowrap}
${M} #tb>details.ac[open]>summary{background:#1c4b85!important;border-color:#4f8ff7!important}
${M} body #tb>details.ac>.pl{position:fixed!important;left:calc(var(--cz) + 6px)!important;right:auto!important;top:6px!important;bottom:auto!important;width:min(480px,calc(100vw - var(--cz) - var(--ld) - 14px))!important;max-width:none!important;max-height:calc(100% - 12px)!important;resize:none;box-sizing:border-box}
${M} #tb .plh{cursor:default}${M} #tb .plh .plp{display:none}${M} #tb .plh .plx{min-width:40px;min-height:32px;font-size:15px}
${M} #tb .pl button,${M} #tb .pl summary{min-height:36px}${M} #tb .d185{grid-template-columns:minmax(0,1fr)}${M} #tb .d185>span{justify-content:flex-start}
/* las hojas siguen dentro de la cinta, pero se abren desde el botón «Hojas» del lado derecho */
${M} body #tb>#ptabs{position:fixed!important;left:auto!important;right:calc(var(--cd) + 6px)!important;top:6px!important;bottom:auto!important;z-index:38;height:auto!important;width:236px!important;max-height:calc(100% - 12px);box-sizing:border-box;padding:8px!important;flex-direction:column;align-items:stretch;gap:4px;overflow:hidden auto;background:rgba(13,17,25,.97);border:1px solid #2f5f9a!important;border-radius:12px;box-shadow:0 10px 30px #000a;visibility:hidden}
${M} body.md189.hj189 #tb>#ptabs{visibility:visible}
${M} body #tb>#ptabs .pt{height:auto!important;min-height:36px;max-width:none;margin:0!important;border:1px solid #2a3850!important;border-radius:8px!important}${M} body #tb>#ptabs .pt>span{flex:1}
${M} body #tb>#ptabs .pt.on{border-color:#2f6fcf!important;grid-template-rows:auto auto;padding:5px 6px!important}${M} #tb>#ptabs .pt.on::after{display:none}
${M} #ptabs .pt.on>.mo59{margin-top:4px;gap:3px}${M} #ptabs .mo59 button{height:32px;line-height:30px;font-size:15px;background:#0d1826;opacity:.6}${M} #ptabs .mo59 button.on{opacity:1;background:#1c3b66}
${M} body #tb>#ptabs .pa{width:100%;height:34px;margin:0}
${M} #pi189{display:flex;flex-direction:column;gap:4px;font-size:11.5px;line-height:1.35;color:#9fc4e8;border-top:1px solid var(--bd);padding-top:6px;margin-top:8px}
${M} #pi189>*{position:static!important;transform:none!important;width:auto!important;height:auto!important;max-width:none!important;white-space:normal!important;border:0!important;background:none!important;padding:0!important;font-size:11.5px!important}
${M} #pi189>#sgcchip{border:1px solid #3d8bff88!important;border-radius:8px;padding:6px 8px!important}
#mo189{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;border:1px solid var(--bd);border-radius:9px;overflow:hidden}#mo189 button{border:0;border-radius:0;min-height:0;padding:0;font-size:17px}${M} body.le189 #mo189 [data-u]{display:none}
${M} .li189{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}${M} .li189 button{min-height:44px;padding:6px 10px;display:flex;gap:9px;align-items:center;text-align:left;font-size:14px}${M} .li189 [data-de].off{display:none}
/* cajón derecho: también un botón por grupo (#rd189); el grupo elegido se abre al lado (#vd189) */
#rd189{position:fixed;right:calc(-10px - var(--cd));top:0;bottom:0;width:var(--cd);box-sizing:border-box;z-index:39;display:flex;flex-direction:column;gap:4px;padding:6px calc(6px + var(--ld)) 6px 6px;visibility:hidden;background:rgba(13,17,25,.96);border-left:1px solid #2f5f9a;box-shadow:-8px 0 30px #000a;transition:right .18s ease-out,visibility 0s .18s}
body.md189 #rd189{right:0;visibility:visible;transition:right .18s ease-out}
#rd189 button{flex:1 1 0;min-height:0;max-height:46px;padding:0 8px;display:flex;align-items:center;gap:7px;font-size:13.5px;text-align:left;overflow:hidden;white-space:nowrap}#rd189 button[aria-expanded=true]{background:#1c4b85;border-color:#4f8ff7}#rd189 button i{font-style:normal;width:20px;text-align:center;flex:none}#rd189 button svg{width:18px;height:18px}
#rd189 .f{flex:1 1 0;min-height:0;max-height:46px;display:grid;grid-template-columns:1fr 1fr;gap:4px}#rd189 .f button{max-height:none;justify-content:center;padding:0}
#vd189{position:fixed;right:calc(var(--cd) + 6px);top:6px;width:236px;max-height:calc(100% - 12px);box-sizing:border-box;z-index:38;padding:8px;overflow:hidden auto;background:rgba(13,17,25,.97);border:1px solid #2f5f9a;border-radius:12px;box-shadow:0 10px 30px #000a;visibility:hidden}
body.md189 #vd189[data-g]{visibility:visible}
${['zoom','mano','vista','ver','nivel'].map(g=>`#vd189[data-g=${g}] [data-g189]:not([data-g189~=${g}])`).join()}{display:none!important}
${M} body #vd189 #v14z{position:static!important;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;max-height:none!important;width:auto;padding:0;border:0;background:none;box-shadow:none}${M} #vd189 #v14z .v22sep{display:none}
${M} body #vd189 #v14z>button:not([style*="display: none"]){width:100%!important;height:44px!important;padding:0 8px!important;display:flex;align-items:center;gap:8px;font-size:15px}
${M} #vd189 #v14z>button[data-r189]::after{content:attr(data-r189);font:500 12.5px/1.15 Inter,system-ui,Arial;text-align:left}
${M} body #vd189 #v14hud{position:static!important;display:flex;flex-wrap:wrap;gap:8px;padding:0;font-size:13px;border:0;background:none;box-shadow:none}${M} #vd189 #v14z:not([data-vacio])+#v14hud{margin-top:8px}${M} #vd189 [data-vacio]{display:none!important}${M} #vd189 #v14hud input[type=number]{width:58px;min-height:34px;font-size:16px}
${M} #vd189 #hudbar131{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;width:100%}${M} #vd189 #hudbar131 button{width:100%;height:44px;display:flex;align-items:center;gap:8px;padding:0 8px;font-size:15px}
${M} #hudbar131 button::after{font:500 12.5px/1.15 Inter,system-ui,Arial;text-align:left}${Object.entries({tip:'Explicar señales',indic:'Ejes o rosa',cubo:'Cubo',prof:'Alturas',luz:'Luz y sombra',proy:'Proyección'}).map(([k,t])=>`${M} #hudbar131 [data-k=${k}]::after{content:'${t}'}`).join('')}
${M} #vd189 #v14hud select{max-width:100%;min-height:38px;font-size:14px}${M} #vd189 #v14hud>*{max-width:100%;flex-wrap:wrap}${M} #vd189 #v14hud button{min-width:42px;min-height:38px}
/* piezas flotantes: el cubo y la cruz. Quietas hasta que se arrastran por su agarre */
.fl189{position:fixed;z-index:45;touch-action:none;user-select:none;-webkit-user-select:none}.fl189 .ag{position:relative;display:grid;place-items:center;width:52px;height:20px;min-height:0;padding:0;margin:0 auto 3px;border-radius:9px;background:#0d1826cc;border:1px solid #2b3a52;color:#8fb2da;cursor:grab;touch-action:none}.fl189 .ag::before{content:'';position:absolute;inset:-9px -14px -3px}.fl189 .ag::after{content:'';width:20px;height:4px;border-block:1.5px solid currentColor}.fl189.mv .ag{background:#1f5fae;border-color:#8fc9ff;color:#fff}
body.sa183 .fl189,body.palopen #cz189,.fl189:has(>#cubo175[hidden]),#cz189[hidden]{display:none!important}
${M} .fl189 #cubo175{position:relative!important;inset:auto!important;width:100px!important;margin:0}${M} .fl189 #cubo175 canvas{width:100px!important;height:100px!important}${M} .fl189 #cubo175 .b{display:none}
#cz189 .c{position:relative;width:138px;height:138px;margin-top:3px;filter:drop-shadow(0 6px 12px #000a)}
#cz189 .c button{position:absolute;width:46px;height:46px;padding:0;border:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:linear-gradient(160deg,#35435a,#1b2536);color:#dcebfb;font:600 8.5px/1 Inter,system-ui,Arial;touch-action:manipulation}#cz189 .c button svg{width:18px;height:18px}
#cz189 .u{left:46px;top:0;border-radius:11px 11px 0 0}#cz189 .d{left:46px;top:92px;border-radius:0 0 11px 11px}#cz189 .l{left:0;top:46px;border-radius:11px 0 0 11px}#cz189 .r{left:92px;top:46px;border-radius:0 11px 11px 0}#cz189 .m{left:46px;top:46px;border-radius:0;background:#202c40}#cz189 .m span{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#121b2a,#2a374c)}
#cz189 .c button:active{filter:brightness(1.35)}#cz189 .c button.on{background:linear-gradient(160deg,#3b8df0,#174f91);color:#fff}#cz189 .c .u.on{background:linear-gradient(160deg,#e5484d,#a31f24)}#cz189 .uno{color:#8296ad}#cz189 em{font-style:normal}#cz189 .m span{font-size:20px;box-shadow:0 0 0 1.5px #4fa3ff,0 0 10px #2b80e688}#cz189 .m img{width:100%;height:100%;border-radius:50%;object-fit:cover;pointer-events:none}#cz189 .m::before{content:'';position:absolute;inset:0}
${M} #simp{margin-left:calc(30px + var(--li))}
/* pestañas que abren y ocultan los cajones */
.pe189{position:fixed;top:50%;z-index:48;width:34px;height:74px;margin-top:-37px;padding:0;display:grid;place-items:center;color:#cfe4ff;background:rgba(16,28,46,.92);border:1px solid #2f6fcf;touch-action:manipulation;transition:left .18s ease-out,right .18s ease-out}
.pe189::before{content:'';position:absolute;inset:-6px -10px}
#pi_189{left:var(--li);border-left:0;border-radius:0 12px 12px 0}body.mi189 #pi_189{left:var(--cz)}#pd_189{right:var(--ld);border-right:0;border-radius:12px 0 0 12px;z-index:37}body.md189 #pd_189{right:var(--cd)}
body.mi189:has(#tb>details.ac[open]) #pi_189,body.md189:is(.hj189,.gr189) #pd_189,${M} body:not(.nopp) #pd_189,body.palopen .pe189{display:none}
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
const izq=v=>{B.classList.toggle('mi189',v);if(v)der(false);if(!v)tb.querySelectorAll(':scope>details[open]').forEach(d=>{d.open=false;});pinta();};
const der=v=>{B.classList.toggle('md189',v);if(!v)grupo('');if(v&&B.classList.contains('mi189'))izq(false);pinta();};
const pes=(id,f)=>{const b=el('button',id);b.type='button';b.className='pe189';b.onclick=e=>{e.stopPropagation();f();};B.appendChild(b);return b;};
const pI=pes('pi_189',()=>izq(!B.classList.contains('mi189'))),pD=pes('pd_189',()=>der(!B.classList.contains('md189')));
function pinta(){[[pI,'mi189','los menús',I.menu,I.izq],[pD,'md189','los controles de la vista',I.vista,I.der]].forEach(([b,c,t,a,z])=>{const o=B.classList.contains(c);b.innerHTML=o?z:a;b.setAttribute('aria-expanded',o);b.title=(o?'Ocultar ':'Mostrar ')+t;b.setAttribute('aria-label',b.title);});coloca();}
const vd=el('div','vd189');const pie=el('div','pi189');
/* lado derecho */
const cer='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',IC={iter:cer+'<path d="M7 4.500v15l12-7.500z" fill="currentColor"/></svg>',ant:cer+'<path d="M15 5l-7 7 7 7"/></svg>',sig:cer+'<path d="M9 5l7 7-7 7"/></svg>',vr:cer+'<path d="M3 7h18v10h-6l-3-3-3 3H3z"/><circle cx="8" cy="11.500" r="1.500"/><circle cx="16" cy="11.500" r="1.500"/></svg>',vis:cer+'<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 12l8-4.500M12 12v9M12 12L4 7.500"/></svg>',alto:cer+'<rect x="7" y="7" width="10" height="10" rx="1" fill="currentColor"/></svg>',cruz:cer+'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>'};
const GR=[['ps','🧠','Psinapsis'],['zoom','🔍','Acercar'],['mano','✋','Mover'],['vista','🧭','Vistas'],['ver','👁','Mostrar'],['nivel','⛰','Niveles'],['hojas','🗂','Hojas']];
const rd=el('div','rd189',GR.map(([k,i,t])=>`<button type="button" data-g="${k}"${k==='ps'?'':' aria-expanded="false"'}><i>${i}</i>${t}</button>`).join('')+`<div class="f"><button type="button" data-f="cubo" title="Mostrar u ocultar el cubo flotante" aria-label="Cubo flotante">${IC.vis}</button><button type="button" data-f="cruz" title="Mostrar u ocultar la cruz de control" aria-label="Cruz de control">${IC.cruz}</button></div>`);rd.setAttribute('role','toolbar');rd.setAttribute('aria-label','Vista del dibujo');B.append(rd,vd);
let ga='';function grupo(g){ga=g;B.classList.toggle('hj189',g==='hojas');B.classList.toggle('gr189',!!g&&g!=='hojas');if(g&&g!=='hojas'){vd.dataset.g=g;vd.scrollTop=0;['v14z','v14hud'].forEach(i=>{const e=$(i);if(e)e.toggleAttribute('data-vacio',![...e.children].some(c=>c.dataset.g189===g));});}else delete vd.dataset.g;rd.querySelectorAll('[aria-expanded]').forEach(b=>b.setAttribute('aria-expanded',b.dataset.g===g));coloca();}
rd.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset.g;if(g==='ps'){der(false);$('bps79').click();}else if(g)grupo(ga===g?'':g);else if(b.dataset.f==='cubo'){if(root.CUBO175)CUBO175.set(!CUBO175.on());estado();coloca();}else{cz.hidden=!cz.hidden;try{localStorage.setItem('iso_movil_cruz',cz.hidden?'0':'1');}catch(x){}estado();coloca();}});
/* de qué grupo es cada control de las dos barras de la vista */
const ZG=[['[data-v14=zin]','zoom','Acercar'],['[data-v14=zout]','zoom','Alejar'],['[data-v14=zfit]','zoom','Encuadrar'],['[data-v14=z1]','zoom','Escala real'],['#bir52','zoom','Ir a lo elegido'],['[title^=Buscar]','zoom','Buscar'],['#bsel59','mano','Seleccionar'],['[data-t=hand]','mano','Desplazar'],['[data-t=orbit]','mano','Orbitar'],['#brot','mano','Girar solo'],['[data-t=medir]','mano','Medir'],['#bvoz61','mano','Por voz'],['#bi','vista','Isométrica'],['#bpl','vista','Planta']];
/* grupo «Más»: usa los botones originales de la cinta */
const ms=el('details','ms189','<summary>⋯ Más</summary><div class="pl"><div class="plh"><b>Más</b><button type="button" class="plx" title="Cerrar" aria-label="Cerrar">✕</button></div><div class="li189"></div></div>');ms.className='ac';ms.querySelector('.pl').append(pie);ms.querySelector('.plx').onclick=()=>{ms.open=false;};tb.appendChild(ms);
const MS=[['bsv','💾','Guardar'],['bcw48t','👥','Coworking'],['bpa189','🎨','Paleta',1],['bar189','📱','Isoflux AR'],['bpc189','⛶','Pantalla completa'],['bver','🏷️','Versiones']];
ms.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b){const o=$(b.dataset.o);ms.open=false;izq(false);if(o)o.click();}});
function mas(){const l=ms.querySelector('.li189');MS.forEach(([i,c,t,ed])=>{if(!$(i)||l.querySelector(`[data-o=${i}]`))return;const b=el('button',null,`<span>${c}</span>${t}`);b.type='button';b.dataset.o=i;if(ed)b.dataset.de='';b.title=$(i).title||t;l.appendChild(b);});l.querySelectorAll('[data-de]').forEach(b=>b.classList.toggle('off',LE));}
/* un solo grupo abierto a la vez */
tb.addEventListener('toggle',e=>{if(e.target.open&&e.target.parentNode===tb)tb.querySelectorAll(':scope>details[open]').forEach(d=>{if(d!==e.target)d.open=false;});},true);

/* ---------- piezas flotantes ---------- */
const lee=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}},FL=[];
function flota(id,k,def){const f=el('div',id,'<button type="button" class="ag" title="Arrastra para mover; dos toques para volver a su lugar" aria-label="Mover"></button>'),a=f.firstChild,o={f,def,p:lee(k)};f.className='fl189';B.appendChild(f);FL.push(o);let d=null,u=0;
 a.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const r=f.getBoundingClientRect();d={x:e.clientX-r.left,y:e.clientY-r.top,x0:e.clientX,y0:e.clientY,mv:false};a.setPointerCapture(e.pointerId);f.classList.toggle('mv',true);});
 a.addEventListener('pointermove',e=>{if(!d)return;if(!d.mv&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<5)return;d.mv=true;o.p={x:e.clientX-d.x,y:e.clientY-d.y,w:innerWidth,h:innerHeight};coloca();});
 const fin=()=>{if(!d)return;const m=d.mv;d=null;f.classList.toggle('mv',false);if(!m){const t=performance.now();if(t-u<400)o.p=null;u=t;coloca();}else{const r=f.getBoundingClientRect();o.p={x:r.left,y:r.top,w:innerWidth,h:innerHeight};}try{if(o.p)localStorage.setItem(k,JSON.stringify(o.p));else localStorage.removeItem(k);}catch(e){}};
 a.addEventListener('pointerup',fin);a.addEventListener('pointercancel',fin);return f;}
/* si se abre un panel a la derecha, se corren para no taparlo y luego vuelven */
function coloca(){const W=innerWidth,Y=innerHeight,cr=B.classList.contains('md189')?rd.offsetWidth:0,hj=$('ptabs'),T=[];if(!B.classList.contains('nopp'))T.push([W-pp.offsetWidth,Y]);if(cr)T.push([W-cr,Y]);
 [[vd,'gr189'],[hj,'hj189']].forEach(([e,c])=>{if(cr&&e&&B.classList.contains(c))T.push([W-cr-6-e.offsetWidth,e.offsetHeight+6]);});
 FL.forEach(o=>{const w=o.f.offsetWidth,h=o.f.offsetHeight;if(!w)return;let[x,y]=o.p?[o.p.x*(o.p.w-w>0?(W-w)/(o.p.w-w):1),o.p.y*(o.p.h-h>0?(Y-h)/(o.p.h-h):1)]:o.def(W,Y,w,h);y=Math.max(0,Math.min(y,Y-h));x=Math.max(0,Math.min(x,W-w,...T.filter(t=>y<t[1]).map(t=>t[0]-w-6)));o.f.style.left=Math.round(x)+'px';o.f.style.top=Math.round(y)+'px';});}
const ld=()=>parseFloat(getComputedStyle(rd).paddingRight)-6||0;
const fc=flota('fc189','iso_movil_cubo',(W,Y,w)=>[W-w-44-ld(),4]),cz=flota('cz189','iso_movil_cruz_pos',(W,Y,w,h)=>[W-w-44-ld(),Y-h-6]);
/* cruz: arriba Iterar, a los lados los dibujos abiertos, abajo VR y al centro Psinapsis. Acciona lo mismo de siempre */
function hoja(d){const H7=root.V27hojas;if(!H7)return;const n=H7.lista().length;if(n<2){try{bgToast('Solo hay un dibujo abierto. Abre otro desde «Hojas» o «Archivo» y pasa de uno a otro con estas flechas.');}catch(e){}return;}H7.ir((H7.activa()+d+n)%n);}
{const c=el('div',null,[['u','iter','Iterar','Iterar: simula la operación de la red'],['l','ant','Anterior','Ir al dibujo abierto anterior'],['m','','','Abrir Psinapsis'],['r','sig','Siguiente','Ir al siguiente dibujo abierto'],['d','vr','VR','Abrir este dibujo en 3D y realidad virtual']].map(([k,i,t,h])=>`<button type="button" class="${k}" title="${h}" aria-label="${h}">${k==='m'?'<span>🧠</span>':IC[i]+`<em>${t}</em>`}</button>`).join(''));c.className='c';c.setAttribute('role','group');c.setAttribute('aria-label','Cruz de control');cz.appendChild(c);
 {const f=D.querySelector('#ps79 .cara180'),u=f&&(f.currentSrc||f.src);if(u){const i=new Image();i.alt='';i.onload=()=>c.querySelector('.m span').replaceChildren(i);i.src=u;}}
 c.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.className[0];if(k==='u')$('bsim').click();else if(k==='m')$('bps79').click();else if(k==='d')$('bsg_vr').click();else hoja(k==='r'?1:-1);setTimeout(estado,80);});}
let es='';
function estado(){const a=[!!sim,root.V27hojas?V27hojas.lista().length:1,!!(root.CUBO175&&CUBO175.on()),!cz.hidden],k=a.join();if(k===es)return;es=k;const q=s=>cz.querySelector(s),u=q('.u');u.classList.toggle('on',a[0]);u.innerHTML=(a[0]?IC.alto:IC.iter)+`<em>${a[0]?'Detener':'Iterar'}</em>`;u.title=a[0]?'Detener la simulación':'Iterar: simula la operación de la red';u.setAttribute('aria-label',u.title);['.l','.r'].forEach(x=>q(x).classList.toggle('uno',a[1]<2));rd.querySelector('[data-f=cubo]').classList.toggle('on',a[2]);rd.querySelector('[data-f=cruz]').classList.toggle('on',a[3]);}
try{cz.hidden=localStorage.getItem('iso_movil_cruz')==='0';}catch(e){}
setInterval(()=>{if(!D.hidden){estado();coloca();}},400);addEventListener('resize',()=>setTimeout(coloca,60));
function junta(){{const e=$('cubo175');if(e&&e.parentNode!==fc)fc.appendChild(e);}['v14z','v14hud'].forEach(i=>{const e=$(i);if(e&&e.parentNode!==vd)vd.appendChild(e);});
 ZG.forEach(([q,g,t])=>{const e=vd.querySelector('#v14z>'+q);if(e&&e.dataset.g189!==g){e.dataset.g189=g;e.dataset.r189=t;}});{const h=$('v14hud');if(h)[...h.children].forEach(e=>{const g=e.id==='hudbar131'?'ver':e.id==='nivHud'?'nivel':'vista';if(e.dataset.g189!==g)e.dataset.g189=g;});}['sgcchip','autopill','sb'].forEach(i=>{const e=$(i);if(e&&e.parentNode!==pie)pie.appendChild(e);});
 const P=$('pal43');if(P&&!$('bpa189')&&!solo){const b=el('button','bpa189','🎨');b.type='button';b.dataset.r189='Paleta';b.title='Paleta del diseñador: componentes para agregar al dibujo';b.onclick=()=>{izq(false);P.querySelector('.band').click();};tb.appendChild(b);}
 const ar=D.querySelector('#pal43 .ar167');if(ar&&!$('bar189')){const b=el('button','bar189','📱');b.type='button';b.title=ar.title;b.onclick=()=>ar.click();tb.appendChild(b);}
 if(puede&&!$('bpc189')){const b=el('button','bpc189','⛶');b.type='button';b.dataset.r189='Pantalla completa';b.title='Usar toda la pantalla del teléfono';b.onclick=()=>{izq(false);if(D.fullscreenElement)D.exitFullscreen();else completa();};tb.appendChild(b);}mas();coloca();}
/* elegir una orden oculta el cajón; las hojas, sus interruptores y el modo no */
tb.addEventListener('click',e=>{const b=e.target.closest('button,summary,.brand,#sgcchip');if(!b||b.closest('.plh,#mo189,#ptabs,#ms189')||b.matches('details.ac:not(#captab)>summary,details.acc>summary'))return;setTimeout(()=>{if(!tb.querySelector(':scope>details[open]'))izq(false);},160);});
cv.addEventListener('pointerdown',()=>{if(B.classList.contains('mi189'))izq(false);if(B.classList.contains('md189'))der(false);},true);

/* ---------- teclado: Psinapsis se ajusta al espacio que deja ---------- */
if(root.SOFIA180&&root.visualViewport){let q=0;const f=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;if(!B.classList.contains('sa183'))return;const A=root.SOFIA180,t=A.marco().teclado&&!!D.activeElement&&D.activeElement.id==='ps79i';
 if(B.classList.contains('te189')!==t){B.classList.toggle('te189',t);const m=D.querySelector('#ps79 .msgs');if(m)setTimeout(()=>{m.scrollTop=m.scrollHeight;},60);}A.mide();A.repinta();});};new Set([root.visualViewport,A0()]).forEach(v=>{if(v){v.addEventListener('resize',f);v.addEventListener('scroll',f);}});D.addEventListener('focusin',f);D.addEventListener('focusout',()=>setTimeout(f,60));function A0(){return root.SOFIA180.marco().v;}}

/* ---------- lectura y edición ---------- */
let LE=!solo;try{if(localStorage.getItem('iso_movil_modo')==='edicion')LE=false;}catch(e){}
const mo=el('div','mo189','<button type="button" data-m="1" title="Modo lectura" aria-label="Modo lectura">👁</button><button type="button" data-m="" title="Modo edición" aria-label="Modo edición">✏️</button><button type="button" data-u="1" title="Deshacer el último cambio" aria-label="Deshacer">↩️</button>');if(!solo)tb.appendChild(mo);
/* en lectura solo quedan activos: cerrar el panel, abrir el mapa y copiar la coordenada */
function bloquea(){if(!LE)return;pp.querySelectorAll('input,select,textarea,button').forEach(x=>{if(!x.disabled&&!/^(pgmap|pgcp|x24)$/.test(x.id))x.disabled=true;});pp.querySelectorAll('[contenteditable=true]').forEach(x=>{x.contentEditable='false';});}
function modo(v,av){LE=v;B.classList.toggle('le189',v);mo.querySelectorAll('[data-m]').forEach(b=>{const o=!!b.dataset.m===v;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o);});mas();
 if(!av)return;try{localStorage.setItem('iso_movil_modo',v?'lectura':'edicion');}catch(e){}
 if(v){start=null;end=null;if(root.DIBPS)DIBPS.modo(false);const s=$('bsel59');if(s&&tool!=='sel')s.click();}panel();draw();try{bgToast(v?'Modo lectura: un dedo mueve el dibujo y un toque muestra los datos.':'Modo edición: un toque o un arrastre puede cambiar el dibujo.');}catch(e){}}
mo.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.u){$('bu').click();return;}if(b)modo(!!b.dataset.m,true);});
new MutationObserver(bloquea).observe(pp,{childList:true,subtree:true});
/* en lectura no hay menú contextual al dejar el dedo ni borrado con teclado */
addEventListener('contextmenu',e=>{if(LE&&e.target===cv){e.preventDefault();e.stopImmediatePropagation();}},true);
addEventListener('keydown',e=>{if(LE&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&(/^(Delete|Backspace)$/.test(e.key)||(e.ctrlKey||e.metaKey)&&/^[zxv]$/i.test(e.key)))e.stopImmediatePropagation();},true);

/* ---------- al abrir las propiedades, la pieza elegida queda a la vista ---------- */
let ab=!B.classList.contains('nopp');new MutationObserver(()=>{const a=!B.classList.contains('nopp');if(a===ab)return;ab=a;if(a)der(false);coloca();if(!a)return;setTimeout(()=>{if(B.classList.contains('nopp')||!sel||sel.k==='a')return;const o=so();if(!o)return;let q;if(sel.k==='n')q=P(o.x,o.y,o.z);else{const a=N(o.a),b=N(o.b);if(!a||!b)return;q=P((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);}
 const x=pp.getBoundingClientRect().left;if(q[0]>x-30){V.ox+=x*.6-q[0];draw();}},60);}).observe(B,{attributes:true,attributeFilter:['class']});

/* las órdenes de dibujo a Psinapsis esperan a que se pase a edición */
if(root.PS79&&root.DIBPS){const a0=PS79.antes;PS79.antes=t=>{const o=LE&&DIBPS.orden(t);return o&&o.length?{s:'lectura',h:'<p>El modo de lectura está activo y esa orden modifica el dibujo. Pase a edición y repítala.</p>',a:[PS79.btn('✏️ Pasar a edición',()=>modo(false,true))]}:a0?a0(t):null;};}

root.MOVIL189={lectura:()=>LE,modo:v=>modo(v,true),izq,der,grupo:g=>{der(true);grupo(g);},coloca,completa};
modo(LE,false);bloquea();junta();pinta();let k=0;const iv=setInterval(()=>{junta();if(++k>40)clearInterval(iv);},500);setTimeout(()=>{try{rs();}catch(e){}},60);
})(window);
