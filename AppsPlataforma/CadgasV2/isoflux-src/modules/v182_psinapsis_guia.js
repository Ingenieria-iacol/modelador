/* v182 · El Explorador y la Ayuda viven en Psinapsis (V44.7)
   Cuatro pestañas bajo el encabezado: Preguntar, Explorador, Ayuda y Conversor de flujo (V44.8). Los botones 🧭 y ❓ de la barra superior quedan ocultos, no se eliminan:
   otros módulos se ubican a partir de ellos. La guía es la misma de siempre (MAN); aquí se busca y se lee por capítulos.
   Al escribir una pregunta se vuelve sola a la conversación. */
(function(root){
'use strict';
const $=i=>document.getElementById(i),box=$('ps79');if(!box||!root.PS79||!root.EXPLORADOR)return;
const X=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),nor=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const win=box.querySelector('.win'),hd=box.querySelector('.hd'),msgs=$('ps79m'),PA=root.EXPLORADOR.pasos;
const css=document.createElement('style');css.textContent=`#bexpl,#bhelp{display:none!important}
#ps79 .n182{flex:none;display:flex;gap:4px;padding:6px 8px 0;border-bottom:1px solid var(--bd)}#ps79 .n182 button{flex:1 1 auto;min-width:0;padding:7px 3px;font-size:12.5px;font-weight:600;background:none;border:1px solid transparent;border-bottom:2px solid transparent;border-radius:8px 8px 0 0;white-space:nowrap}#ps79 .n182 button:hover{background:#ffffff0d}#ps79 .n182 [aria-selected=true]{color:#fff;border-bottom-color:#f59e0b;background:#ffffff0a}
#gu182{display:none;flex:1;min-height:0;overflow:auto;padding:10px 12px;font-size:13px;line-height:1.55;overscroll-behavior:contain}#ps79 .win.g182>:not(.hd):not(.n182):not(#gu182):not(#vi180){display:none!important}body:not(.sa183) #ps79 .win.g182>#vi180{display:none!important}#ps79 .win.g182>#gu182{display:block}
#gu182 .ac{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 9px}#gu182 .ac button{font-size:12px;padding:5px 9px}#gu182 .ac .pr{background:#1d5fd8;border-color:#2f86e8;color:#fff;font-weight:600}
#gu182 input{width:100%;box-sizing:border-box;margin:0 0 9px;padding:8px 10px;font-size:13px}
#gu182 .it{display:block;width:100%;text-align:left;padding:8px 10px;margin:0 0 4px;border-radius:8px;border:1px solid transparent;background:#ffffff08;font-size:13px;line-height:1.4;white-space:normal}#gu182 .it:hover{border-color:#2f6fcf}#gu182 .it small{display:block;opacity:.72;font-size:12px;font-weight:400;margin-top:2px}
#gu182 .ps{border:1px solid #f59e0b;border-radius:10px;padding:10px 12px;margin:0 0 6px;background:#ffffff0a}#gu182 .ps b{font-size:14px}#gu182 .ps p{margin:5px 0 9px}#gu182 .ps .ac{margin:0}
#gu182 .cap h3{margin:4px 0 8px;font-size:15.5px;color:#8fc9ff}#gu182 .cap h4{margin:12px 0 3px;color:#8fc9ff}#gu182 .cap p,#gu182 .cap li{margin:3px 0}#gu182 .cap ul,#gu182 .cap ol{padding-left:19px;margin:5px 0}#gu182 .cap img{max-width:100%;height:auto;border-radius:8px;cursor:zoom-in}#gu182 .cap table{display:block;overflow-x:auto;max-width:100%;border-collapse:collapse;font-size:12px}#gu182 .cap td,#gu182 .cap th{padding:4px 6px;border:1px solid var(--bd);text-align:left}#gu182 .cap .mfig{margin:10px 0;text-align:center}#gu182 .cap figcaption{font-size:11.5px;opacity:.75}#gu182 mark{background:#f59e0b55;color:inherit;border-radius:3px}
body.ex182 #ps79{z-index:100003!important}
/* en laptop la barra flotante de escribir tapaba el final de la barra inferior (Niveles: agregar y ver) */
@media(min-width:1270px) and (max-width:1490px){body:not(.ps180):not(.sa183) #ps79 .bar{margin-left:auto;max-width:calc(100vw - 925px)}}`;document.head.appendChild(css);

const nav=document.createElement('div');nav.className='n182';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Psinapsis');
nav.innerHTML=[['chat','💬 Preguntar'],['explorador','🧭 Explorador'],['ayuda','❓ Ayuda'],['conversor','⇄ Conversor']].map(([k,t])=>`<button type="button" role="tab" data-g182="${k}" aria-selected="${k==='chat'}">${t}</button>`).join('');hd.after(nav);
const pg=document.createElement('div');pg.id='gu182';pg.setAttribute('role','tabpanel');win.appendChild(pg);
let modo='chat',paso=-1,cap=-1,busca='';
function pon(m){if(m!=='explorador')suelta();if(m!==modo){modo=m;cap=-1;}win.classList.toggle('g182',m!=='chat');nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.g182===m)));if(m==='explorador')explora();else if(m==='ayuda')ayuda();else if(m==='conversor'){pg.innerHTML='';CONVFLOW.montar(pg);}pg.scrollTop=0;}
function abre(m){PS79.abrir(true);pon(m);if(m==='ayuda'||m==='conversor')setTimeout(()=>{const i=m==='ayuda'?$('q182'):pg.querySelector('.cvflow input');if(i&&innerWidth>=900&&!window.MOVIL)i.focus();},60);}

/* ---------- Explorador ---------- */
const suelta=()=>{paso=-1;document.body.classList.toggle('ex182',false);EXPLORADOR.quita();},ancho=()=>innerWidth>=900&&!window.MOVIL;
function explora(){pg.innerHTML=`<div class="ac"><button type="button" class="pr" data-e="rec">▶ Recorrido completo</button><button type="button" data-e="pdf" title="Descargar la guía del Explorador en PDF">⬇ Guía en PDF</button></div>`+PA.map((s,i)=>i===paso?`<div class="ps"><b>${s.icon} ${X(s.title)}</b><p>${X(s.desc)}</p><div class="ac"><button type="button" data-p="${i-1}"${i?'':' disabled'}>‹ Anterior</button><button type="button" class="pr" data-p="${i+1}">${i===PA.length-1?'Terminar':'Siguiente ›'}</button><span style="flex:1"></span><button type="button" data-e="fin">Dejar de señalar</button></div></div>`:`<button type="button" class="it" data-p="${i}">${s.icon} ${X(s.title)}</button>`).join('');}
function va(i){if(i<0)return;if(i>=PA.length){suelta();explora();return;}
 if(!ancho()){PS79.abrir(false);EXPLORADOR.start(i);return;}/* en celular el panel taparía lo señalado: se usa la tarjeta flotante */
 paso=i;document.body.classList.toggle('ex182',true);explora();EXPLORADOR.foco(i);const a=pg.querySelector('.ps');if(a)a.scrollIntoView({block:'nearest'});}

/* ---------- Ayuda ---------- */
const texto=s=>{if(!s.__t182){const d=document.createElement('div');d.innerHTML=JSON.stringify(s.b).replace(/data:image[^"\\]+|isoflux-img\/[\w.-]+/g,'');Object.defineProperty(s,'__t182',{value:nor(d.textContent.replace(/\["(p|h|ul|ol|tbl|img|fig)",|[\[\]"\\]/g,' ')),enumerable:false});}return s.__t182;};
/* el capítulo ya está armado en la guía completa (con sus figuras y tablas): se copia de ahí */
const seccion=i=>{const h=document.querySelector('#hbd #m'+i),s=h&&h.closest('.msec');if(!s)return null;const c=s.cloneNode(true);c.style.display='';c.className='cap';c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));return c;};
function lista(){const L=pg.querySelector('.l');if(!L)return;const W=nor(busca).split(/\s+/).filter(w=>w.length>1);let R=MAN.map((s,i)=>({s,i,p:0}));
 if(W.length){R=R.map(r=>{const t=nor(r.s.t),b=texto(r.s);r.p=W.every(w=>t.includes(w)||b.includes(w))?W.reduce((a,w)=>a+(t.includes(w)?10:0)+Math.min(5,b.split(w).length-1),0):0;return r;}).filter(r=>r.p).sort((a,b)=>b.p-a.p);}
 L.innerHTML=R.map(r=>{let x='';if(W.length){const b=texto(r.s),k=b.indexOf(W[0]);if(k>=0){const a=Math.max(0,k-40);x=`<small>…${X(b.slice(a,k))}<mark>${X(b.slice(k,k+W[0].length))}</mark>${X(b.slice(k+W[0].length,k+90))}…</small>`;}}return`<button type="button" class="it" data-c="${r.i}">${X(r.s.t)}${x}</button>`;}).join('')||`<p>La guía no tiene nada con «${X(busca)}». Intente con otra palabra o consúltelo en Preguntar.</p>`;}
function ayuda(){if(cap>=0){pg.innerHTML=`<div class="ac"><button type="button" data-e="volver">‹ Todos los temas</button><button type="button" data-e="guia">Abrir en ventana</button></div>`;const c=seccion(cap);if(c)pg.appendChild(c);return;}
 pg.innerHTML=`<input id="q182" type="search" placeholder="Buscar en la guía…" aria-label="Buscar en la guía" autocomplete="off"><div class="ac"><button type="button" data-e="guia">📖 Guía completa</button><button type="button" data-e="desc">⬇ Descargas</button><button type="button" data-e="perfil">📄 Perfil de usuario</button></div><div class="l"></div>`;
 const i=$('q182');i.value=busca;i.oninput=()=>{busca=i.value;lista();};['keydown','keyup'].forEach(k=>i.addEventListener(k,e=>e.stopPropagation()));lista();}
const enGuia=re=>[...document.querySelectorAll('#hlp header button')].find(b=>re.test(b.textContent));
pg.addEventListener('click',e=>{const im=e.target.closest('.cap img');if(im){const z=$('verzoom');if(z){z.querySelector('img').src=im.src;z.classList.add('on');}return;}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.p!==undefined)va(+d.p);else if(d.c!==undefined){cap=+d.c;ayuda();pg.scrollTop=0;}
 else if(d.e==='rec')va(0);else if(d.e==='fin'){suelta();explora();}else if(d.e==='pdf')EXPLORADOR.dlPdf();
 else if(d.e==='volver'){cap=-1;ayuda();}
 else if(d.e==='guia'){$('hlp').classList.add('on');const c=cap,q=$('hq');if(q&&q.value){q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));}if(c>=0)setTimeout(()=>{const h=document.querySelector('#hbd #m'+c);if(h)h.scrollIntoView({block:'start'});},60);}
 else if(d.e==='desc'){const x=enGuia(/Descargas/);if(x)x.click();}else if(d.e==='perfil'){const x=$('bperfilpdf');if(x)x.click();}});
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b)pon(b.dataset.g182);});
nav.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;const L=[...nav.children],b=L[(L.indexOf(document.activeElement)+k+3)%3];e.preventDefault();e.stopPropagation();b.focus();b.click();});

/* al preguntar se vuelve a la conversación; al plegar Psinapsis se deja de señalar */
new MutationObserver(L=>{if(modo!=='chat'&&L.some(m=>[...m.addedNodes].some(n=>n.classList&&n.classList.contains('yo'))))pon('chat');}).observe(msgs,{childList:true});
new MutationObserver(()=>{if(paso>=0&&(!box.classList.contains('open')||box.classList.contains('oculto'))){suelta();explora();}}).observe(box,{attributes:true,attributeFilter:['class']});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&paso>=0){e.preventDefault();e.stopPropagation();suelta();explora();}},true);

/* ---------- por escrito o por voz ---------- */
const boton=(t,a)=>`<button type="button" data-i182="${a}">${t}</button>`;
msgs.addEventListener('click',e=>{const b=e.target.closest('[data-i182]');if(!b)return;const[a,i,u]=b.dataset.i182.split(':');if(a==='conversor'){CONVFLOW.abrir(i,u);return;}abre(a);if(i!==undefined)va(+i);});
const CL=[[1,/menu archivo|guardar el proyecto/],[2,/portal|registro de proyectos/],[4,/nivel|planta/],[7,/simulacion|iterar/],[8,/memoria de calculo/],[9,/resultados/],[11,/cronograma/],[12,/normas|auditor/],[13,/entregables|informe/]];
/* conversión de caudal: «convierte 5 kg/h a m³/h» */
const UN=[['m3h','(?:m3|m³|metros? cubicos?) ?(?:/|por) ?h(?:ora)?|m3h'],['kgd','(?:kg|kilos?|kilogramos?) ?(?:/|por|al) ?(?:dia|d)'],['kgh','(?:kg|kilos?|kilogramos?) ?(?:/|por) ?h(?:ora)?'],['tond','(?:ton|toneladas?|t) ?(?:/|por|al) ?(?:dia|d)'],['lbh','(?:lbs?|libras?) ?(?:/|por) ?h(?:ora)?'],['galh','(?:gal|galon(?:es)?) ?(?:/|por) ?h(?:ora)?'],['ft3h','(?:ft3|ft³|pies? ?(?:3|³|cubicos?)|pcs?) ?(?:/|por) ?h(?:ora)?|cfh'],['Lh','(?:l|lts?|litros?) ?(?:/|por) ?h(?:ora)?'],['kcal','(?:kcal|kilocalorias?) ?(?:/|por) ?h(?:ora)?'],['BTUh','btus?(?: ?(?:/|por) ?h(?:ora)?)?'],['MJh','(?:mj|megajulios?) ?(?:/|por) ?h(?:ora)?'],['kW','kw|kilovat?ios?|kilowatts?']];
const uni=x=>{const u=UN.find(([,e])=>new RegExp('^(?:'+e+')$').test(x.trim()));return u&&u[0];},TU=UN.map(u=>u[1]).join('|');
const nume=x=>{const c=x.includes(','),p=x.includes('.');return parseFloat(c&&p?(x.lastIndexOf(',')>x.lastIndexOf('.')?x.replace(/\./g,'').replace(',','.'):x.replace(/,/g,'')):c?x.replace(',','.'):/^[1-9]\d{0,2}(\.\d{3})+$/.test(x)?x.replace(/\./g,''):x);};
const RC=new RegExp('(?:^|\\s)(\\d[\\d.,]*) ?('+TU+')(?=$|\\s)(?: (?:a|en|son en|equivalen? a) ('+TU+')(?=$|\\s))?');
function caudal(t){const q=nor(t).replace(/[¿?¡!]/g,' ').replace(/[.,;](?=\s|$)/g,' ').replace(/\s+/g,' ').trim();
 if(/^((abre|abrir|muestra|muestrame|ver|necesito|quiero)( ver)? )?(el |un )?(conversor|convertidor)( de (flujo|caudal|unidades))?$/.test(q))return{h:'<p>El <b>Conversor de flujo</b> está abierto: escriba un valor en cualquier unidad para consultar las demás.</p>',s:'abrir',m:'conversor'};
 let m=RC.exec(q),a,v;if(!m)return null;const suelto=m[0].trim()===q;a=uni(m[2]);v=nume(m[1]);
 if(!m[3]){const y=new RegExp('(?:cuant[oa]s? |en |a )('+TU+')(?= (?:son|es|hay en|equivalen))').exec(q);if(y)m[3]=y[1];}
 if(!suelto&&!m[3]&&!/\b(convierte|convertir|convierteme|conversion|pasa|pasar|equivale|equivalen|equivalencias?)\b/.test(q))return null;
 const d=m[3]&&uni(m[3]);if(!isFinite(v)||!a)return null;
 if(!CONVFLOW.glp()&&[a,d].some(k=>k==='galh'||k==='Lh'))return{h:'<p>Los galones y litros por hora son de <b>GLP líquido</b>, y el fluido de este proyecto es otro. Cámbielo en Cálculo ▸ 🧮 Cálculo si requiere esa conversión.</p>',s:'respuesta',a:[boton('⇄ Abrir el conversor','conversor')]};
 const R=CONVFLOW.conv(v,a),N=k=>R.find(x=>x.k===k),A=N(a),D=d&&N(d);if(!R)return null;
 return{s:'conversion',h:(D?`<p><b>${CONVFLOW.num(v)} ${A.n}</b> equivalen a <b>${CONVFLOW.num(D.v)} ${D.n}</b>.</p>`:`<p><b>${CONVFLOW.num(v)} ${A.n}</b> equivalen a:</p><table class="cvt">${R.filter(x=>x.k!==a).map(x=>`<tr><td>${x.n}</td><td>${CONVFLOW.num(x.v)}</td></tr>`).join('')}</table>`)+`<p><small>${CONVFLOW.nota()}</small></p>`,a:[boton('⇄ Ver todas las unidades',`conversor:${v}:${a}`)]};}
function mia(t){const cq=caudal(t);if(cq)return cq;const q=nor(t).replace(/[¿?¡!.,]/g,' ').replace(/\s+/g,' ').trim();
 if(/^((abre|abrir|muestra|muestrame|inicia|iniciar|ver|quiero)( ver)? )?(el |la |un )?(explorador|recorrido guiado|tour( guiado)?)$/.test(q))return{h:'<p>El <b>Explorador</b> está abierto: elija una función y se la señalaré en la pantalla.</p>',s:'abrir',m:'explorador'};
 if(/^((abre|abrir|muestra|muestrame|ver|necesito|quiero)( ver)? )?(la |el )?(ayuda|manual( de uso)?|guia( de uso)?)$/.test(q))return{h:'<p>La <b>Ayuda</b> está abierta: busque un tema o elíjalo de la lista.</p>',s:'abrir',m:'ayuda'};
 if(/^(en )?donde (esta|estan|queda|quedan|encuentro|veo)\b/.test(q)){const c=CL.find(x=>x[1].test(q));if(c){const s=PA[c[0]];return{s:'guia',h:`<p>${s.icon} <b>${X(s.title)}.</b> ${X(s.desc)}</p>`,a:[boton('🧭 Señalar en la pantalla','explorador:'+c[0])]};}}
 return null;}
{const a0=PS79.antes;PS79.antes=t=>{const r=mia(t);if(r){if(r.m)setTimeout(()=>pon(r.m),900);return r;}return a0?a0(t):null;};}
{const b=$('bps79');if(b)b.title='Psinapsis: pregúntale al dibujo, Explorador de funciones, Ayuda y Conversor de flujo';}
root.GUIA182={abre,modo:()=>modo,paso:()=>paso};
})(window);
