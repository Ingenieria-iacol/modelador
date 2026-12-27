/* ===== V44 · Paleta de equipos de consumo completa =====
   La paleta ofrecía 15 de los equipos del catálogo y el resto solo se elegía en la ficha. Aquí se completa:
   · Un botón por cada modelo 3D distinto, repartidos en Residenciales, Comerciales, Industriales y Genéricos.
   · Freidor (= Freidora), Estufa de quemadores de anillo (= Estufa industrial) y Soplete oxicorte (O₂) (= Lanza de
     oxicorte) son el mismo equipo con otro nombre: se siguen eligiendo en la ficha, sin repetirlos en la paleta.
   · Los equipos que piden caudal de oxígeno o aire van en «Oxígeno y gases medicinales», junto a la toma de O₂.
   · La potencia inicial de cada uno sale del mismo estimador de su ficha, para que no haya dos valores de referencia. */
(function(){
'use strict';
const P=window.EQPAL;if(!P||typeof RO!=='undefined'&&RO)return;
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const GRUPOS=[
 ['Residenciales',{'Estufa residencial':'','BBQ':'🍖','Calentador de paso':'','Calentador de acumulación':'','Secadora':'','Chimenea / calefactor':'','Chimenea':'🏠','Calefactor de ambiente':'🌡️','Calentador de piscina':'🏊','Vaporizador (sauna)':'🧖'}],
 ['Comerciales',{'Estufa industrial':'','Estufa de quemadores de flauta':'🔥','Chaguarma':'🥙','Plancha / asador':'','Plancha':'🍳','Parrilla':'🍢','Freidora':'','Marmita':'','Sartén basculante':'🥘','Baño maría':'🍲','Samovar':'🫖','Horno':'','Horno de convección':'🥐','Horno rotatorio':'🍞','Lavavajillas':'🍽️'}],
 ['Industriales',{'Caldera':'','Quemador':'','Generador a gas':'','Crisol':'🫕','Horno de revenido':'🌡️','Autoclave':'🧪','Soplete':'🔥','Lanza de oxicorte':'✂️'}],
 ['Genéricos',{'Línea matriz (alimenta varias zonas)':'','Otro equipo':''}]];
/* caudal de referencia (L/min) de los equipos que no se dimensionan por potencia: el mismo de O2_TOMAS */
const OXI=[['Toma de aire medicinal','Unidad terminal de aire medicinal'],['Ventilador mecánico (pico)','Ventilador mecánico, consumo pico'],['Toma de aire para herramienta','Punto de aire comprimido para herramienta neumática'],['Horno / quemador con oxígeno','Horno o quemador enriquecido con oxígeno']];
const est=(k,c)=>{try{return Math.round((+window.EQATTR[k].est({})[c]||0)*10)/10;}catch(e){return 0;}};
GRUPOS.forEach(([,o])=>Object.keys(o).forEach(k=>{if(o[k])P.ico[k]=o[k];if(!(k in P.kw))P.kw[k]=est(k,'kw')||10;}));

const css=document.createElement('style');css.textContent=`.accb.tiles>.g171{grid-column:1/-1;font-size:11px;font-weight:700;letter-spacing:.3px;opacity:.75;margin:6px 0 0;padding-bottom:3px;border-bottom:1px solid var(--bd,#253248)}.accb.tiles>.g171:first-child{margin-top:0}`;document.head.appendChild(css);

function consumo(){const b0=document.querySelector('.accb button[data-eq97],#pal43 .tiles button[data-eq97]');if(!b0)return false;const c=b0.parentElement;if(c.querySelector('.g171'))return true;
 const q=est('Lanza de oxicorte','qlm'),corto=k=>k.replace(' (alimenta varias zonas)','');let n=0;
 c.innerHTML=GRUPOS.map(([g,o])=>`<div class="g171">${g}</div>`+Object.keys(o).map(k=>{n++;const r=k==='Lanza de oxicorte'&&q?`${q} L/min de oxígeno`:`${P.kw[k]} kW`;return`<button type="button" data-eq97="${E(k)}" title="${E(k)}: clic en el extremo de una tubería o en el dibujo para ubicarlo (${r} de referencia, editable en la ficha)"><span class="i97">${P.ico[k]}</span>${E(corto(k))}</button>`;}).join('')).join('');
 const s=c.closest('details');const m=s&&s.querySelector('summary small');if(m)m.textContent=n;return true;}
/* la toma de O₂ existente sirve de molde: mismo comportamiento al insertar */
function oxigeno(){const a=document.getElementById('acc_o2'),m=a&&[...a.querySelectorAll('button[data-t=consumo]')][0];if(!m)return false;if(a.querySelector('[data-o171]'))return true;let ref=m;
 OXI.forEach(([k,ti])=>{const T=(window.O2_TOMAS||[]).find(t=>t[0]===k);if(!T)return;const b=m.cloneNode(true),pre=JSON.stringify({__eq:{nombre:k,qlm:T[1]}});b.dataset.o171='1';b.dataset.pre=pre;b.title=`${ti}; caudal de diseño ${T[1]} L/min (editable)`;
  const t=[...b.childNodes].reverse().find(x=>x.nodeType===3&&x.textContent.trim());if(t)t.textContent=k.replace(' (pico)','');
  b.onclick=()=>{m.onclick();window.PRESET={t:'consumo',sp:JSON.parse(pre)};document.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x===b));};ref.after(b);ref=b;});
 const s=a.querySelector('summary small');if(s)s.textContent=a.querySelectorAll('.accb button').length;return true;}
const listo=()=>{const x=consumo(),y=oxigeno();return x&&y;};
if(!listo()){let n=0;const t=setInterval(()=>{if(listo()||++n>60){clearInterval(t);try{window.ISO_RENDER.paleta();}catch(e){}}},250);}

/* la lanza de oxicorte consume oxígeno por caudal además del gas de calentamiento */
const a0=addNode;addNode=function(){const n=a0.apply(this,arguments);try{if(n&&n.eq&&n.eq.nombre==='Lanza de oxicorte'&&!(+n.eq.qlm>0)){const q=est('Lanza de oxicorte','qlm');if(q)n.eq.qlm=q;}}catch(e){}return n;};
/* al ubicar el equipo sobre el extremo de una tubería, Isoflux convierte el nodo que ya existe en vez de crear uno,
   y el equipo elegido se perdía (quedaba «Punto de consumo»). Aquí se le asigna igual que cuando el nodo es nuevo */
let elegido=null,enEq=false;/* el botón del equipo pulsa por dentro el de «consumo»: ese clic no lo borra */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-eq97],[data-t]');if(b){if(b.dataset.eq97){elegido=b.dataset.eq97;enEq=true;setTimeout(()=>enEq=false,0);}else if(!enEq)elegido=null;}},true);
if(window.placeEnd){const c0=window.placeEnd;window.placeEnd=function(t){const r=c0.apply(this,arguments);try{if(t!=='flexible'&&r&&r!==true&&window.PRESET&&PRESET.t===t&&window.V26ins)V26ins(r,t);/* tomas de O₂ y demás plantillas */if(t==='consumo'&&elegido&&r&&r!==true&&r.type==='consumo'&&(!r.eq||!r.eq.nombre||r.eq.nombre==='Ninguno')){r.eq=Object.assign({},r.eq,{nombre:elegido,kw:P.kw[elegido]||10});if(/matriz/i.test(elegido))r.eq.zonas=r.eq.zonas||3;if(elegido==='Lanza de oxicorte'){const q=est('Lanza de oxicorte','qlm');if(q)r.eq.qlm=q;}}}catch(e){}return r;};}
/* al buscar en la paleta los rótulos de grupo estorban: solo quedan los que tienen resultados */
document.addEventListener('input',e=>{if(e.target.id==='pal24q')setTimeout(()=>document.querySelectorAll('.g171').forEach(h=>{let x=h.nextElementSibling,v=false;while(x&&!x.classList.contains('g171')){if(x.style.display!=='none')v=true;x=x.nextElementSibling;}h.style.display=v?'':'none';}),0);});
})();
