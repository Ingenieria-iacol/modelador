/* ===== V44.6 · Minimizar y maximizar en todas las ventanas =====
   Toda ventana con encabezado (Cálculo, Despiece, Proyecto, Cronograma, Revisión…) lleva los dos botones junto al de cierre.
   Minimizada queda como una franja con su título en la parte baja, sin perder lo escrito; maximizada ocupa la pantalla. Al cerrarla vuelve a su
   tamaño. Solo se agregan clases y dos botones: el contenido de la ventana no se toca. Arrastrar por el encabezado y ajustar desde la esquina
   siguen igual. */
(function(root){
'use strict';
const css=document.createElement('style');css.textContent=`.b179{flex:none;display:inline-grid!important;place-items:center;width:32px;min-width:32px;height:28px;padding:0!important;cursor:pointer}.b179 svg{display:block}
.max179{position:fixed!important;inset:6px!important;width:auto!important;height:auto!important;min-width:0!important;max-width:none!important;max-height:none!important;transform:none!important;margin:0!important;resize:none!important}.max179>header{cursor:default!important}
.max179.v179f>:nth-child(2):last-child{flex:1;min-height:0;max-height:none!important}
.min179{position:fixed!important;top:auto!important;right:auto!important;left:var(--x179,8px)!important;bottom:52px!important;width:290px!important;height:auto!important;min-width:0!important;min-height:0!important;max-width:calc(100vw - 16px)!important;transform:none!important;margin:0!important;resize:none!important;overflow:hidden!important}
.min179>:not(header){display:none!important}.min179>header{flex-wrap:nowrap!important;margin:0!important;cursor:default!important}.min179>header>:not(b,.b179,.c179){display:none!important}.min179>header>b{flex:1!important;min-width:0!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
#pj .pbx{width:min(880px,96vw)}
@media(max-width:760px){.max179{inset:0!important;border-radius:0!important}}`;document.head.appendChild(css);
const ic=d=>`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,IM=ic('<path d="M5 18h14"/>'),IX=ic('<rect x="5" y="5" width="14" height="14" rx="1.500"/>'),IR=ic('<rect x="4" y="8" width="12" height="12" rx="1.500"/><path d="M8 8V4h12v12h-4"/>');
const L=new Map(),est=b=>b.classList.contains('min179')?'min':b.classList.contains('max179')?'max':'';
const vis=b=>b.isConnected&&b.getClientRects().length>0;
function filas(){let x=8,n=0;L.forEach((o,b)=>{if(est(b)!=='min'||!vis(b))return;const w=Math.min(290,innerWidth-16);if(x+w>innerWidth-4){x=8+12*++n;}b.style.setProperty('--x179',x+'px');x+=w+6;});}
function pinta(b){const e=est(b);b.querySelectorAll(':scope>header>.b179').forEach(q=>{const m=q.dataset.a==='min',on=e===q.dataset.a,h=on?IR:m?IM:IX,t=on?'Restaurar la ventana':m?'Minimizar la ventana':'Maximizar la ventana';if(q.dataset.t!==t){q.dataset.t=t;q.innerHTML=h;q.title=t;q.setAttribute('aria-label',t);}});}
function pon(b,e){const a=est(b);if(a===e)return;b.classList.toggle('min179',e==='min');b.classList.toggle('max179',e==='max');pinta(b);filas();setTimeout(()=>dispatchEvent(new Event('resize')),30);}
const CI=/^\s*(✕|×|cerrar)\s*$/i;
function botones(b){const h=b.querySelector(':scope>header');if(!h||h.querySelector(':scope>.b179'))return;const c=[...h.children].reverse().find(x=>x.matches('button')&&CI.test(x.textContent));if(c)c.classList.add('c179');
 ['min','max'].forEach(a=>{const q=document.createElement('button');q.type='button';q.className='b179';q.dataset.a=a;q.onclick=e=>{e.stopPropagation();pon(b,est(b)===a?'':a);};if(c)c.before(q);else h.append(q);});pinta(b);}
/* raíz: el elemento que se muestra u oculta; caja: la ventana con su encabezado */
function toma(raiz,caja){if(!caja||L.has(caja))return;L.set(caja,raiz);if(getComputedStyle(caja).display==='flex')caja.classList.add('v179f');botones(caja);
 let v=vis(caja),e0='';new MutationObserver(()=>{botones(caja);const n=vis(raiz);if(raiz===caja&&e0!==est(caja)&&n){e0=est(caja);v=n;filas();return;/* el cambio de clase fue de estos botones */}/* al cerrar, o al volver a pedir una ventana que estaba minimizada, recupera su tamaño */if(v&&!n)pon(caja,'');else if(v&&n&&est(caja)==='min')pon(caja,'');v=n;filas();}).observe(raiz,{attributes:true,attributeFilter:['class','style']});
 new MutationObserver(()=>botones(caja)).observe(caja,{childList:true});const h=caja.querySelector(':scope>header');if(h)new MutationObserver(()=>botones(caja)).observe(h,{childList:true});
 caja.addEventListener('pointerdown',e=>{if(est(caja)&&e.target.closest('header')&&!e.target.closest('button,select,input,textarea,label,a'))e.stopImmediatePropagation();},true);
 caja.addEventListener('dblclick',e=>{if(est(caja)&&e.target.closest('header')&&!e.target.closest('button,select,input,textarea,label,a')){e.stopImmediatePropagation();pon(caja,'');}},true);}
function busca(){document.querySelectorAll('body>.ov,body>#md,body>#dlv,#cw>.ov').forEach(o=>{const c=[...o.children].find(x=>x.querySelector(':scope>header'));if(c)toma(o,c);});['zst','cw48'].forEach(i=>{const e=document.getElementById(i);if(e&&e.querySelector(':scope>header'))toma(e,e);});}
busca();new MutationObserver(busca).observe(document.body,{childList:true});addEventListener('resize',filas);
root.VENT179={lista:()=>[...L].map(([c,r])=>[r.id||r.className,c]),estado:pon,busca};
})(window);
