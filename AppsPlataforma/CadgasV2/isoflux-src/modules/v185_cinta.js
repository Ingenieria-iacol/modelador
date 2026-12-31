/* v185 · Cinta de opciones ordenada por el trabajo (V45)
   Archivo · Edición · Vista · Capas · Cálculo · Obra y mantenimiento · Entregables.
   Los botones NO se rehacen: se mueven los mismos nodos, con su id y sus eventos. Los menús anteriores siguen en #tb, ocultos (.c185old):
   otros módulos los buscan por su nombre y algunos agregan opciones tarde; «recoge» pasa esas opciones al menú nuevo.
   Lo que estaba dos veces queda en el menú oculto. Las descargas se agrupan por documento y accionan la fila original.
   Para agregar una opción nueva a la cinta: créala donde sea dentro de #tb y ponla en MAPA. */
(function(root){
'use strict';
const D=document,$=i=>D.getElementById(i),tb=$('tb');if(!tb||$('c185arc'))return;
const nm=d=>((d.querySelector('summary')||{}).textContent||'').replace(/[▾\s]+$/,'').trim();
const viejos=[...tb.querySelectorAll(':scope>details.ac')].filter(d=>d.id!=='captab'),viejo=re=>viejos.find(d=>re.test(nm(d)));
const oA=viejo(/^Archivo/),oV=viejo(/^Vista/),oP=$('par89');if(!oA||!oV)return;
root.CINTA185={};/* v27.0 deja de devolver «Modelo real» y «Lista de precios» a Control */
const el=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const T=(sel,re)=>()=>[...tb.querySelectorAll(sel)].find(b=>re.test(b.textContent)),I=id=>()=>$(id),Q=s=>()=>tb.querySelector(s);
const acc=re=>()=>[...tb.querySelectorAll('details.acc')].find(a=>!a.dataset.c185&&re.test(a.querySelector('summary').textContent));
const sube=(f,s)=>()=>{const e=f();return e&&e.closest(s);};

/* ---------- descargas: una fila por documento, con sus formatos ---------- */
const filas=()=>[...oA.querySelectorAll('.dlr')],fila=(t,x)=>filas().find(r=>r.querySelector('b').textContent.trim()===t&&(!x||r.querySelector('.fm').textContent.trim()==='.'+x));
const baja=(t,x)=>{const r=fila(t,x),b=r&&r.querySelector('button');if(!b){try{bgToast('Esta descarga no está disponible en este dibujo.');}catch(e){}return;}b.click();};
const NF={pdf:'PDF',xlsx:'Excel',csv:'CSV',json:'JSON',html:'HTML',png:'PNG',dxf:'DXF'};
function doc(t,d,fs){const r=el('div','d185',`<div><b>${t}</b><p>${d}</p></div><span></span>`),s=r.lastChild;fs.forEach(([x,o,n])=>{const b=el('button',null,n||'⬇ '+NF[x]);b.type='button';b.dataset.doc185=o+'|'+x;b.title=(n?'Abrir ':'Descargar ')+t+(n?'':' en '+NF[x]);b.onclick=()=>{baja(o,x);cierra(b);};s.appendChild(b);});return()=>r;}
const mini=(txt,tit,t,x)=>{const b=el('button',null,txt);b.type='button';b.title=tit;b.dataset.doc185=t+'|'+x;b.onclick=()=>{baja(t,x);cierra(b);};return()=>b;};

/* ---------- líneas de proyección: un solo interruptor para plomos y superficie, el mismo del ojo de la barra inferior ---------- */
const ojo=()=>[...D.querySelectorAll('#hudbar131 button')].find(b=>/l[ií]neas de proyecci/i.test(b.title));
const bpr=el('button',null,'Líneas de proyección');bpr.id='bpr185';bpr.type='button';bpr.title='Muestra u oculta las líneas punteadas entre la red y el piso: plomos de altura y superficie sobre lo enterrado. Es el mismo ojo de la barra inferior';
const proy=()=>!!((root.PLOMOS39&&PLOMOS39())||(root.PISO24&&PISO24.sup&&PISO24.sup()));
const pinta=()=>{const o=ojo();bpr.classList.toggle('on',o?o.classList.contains('on')&&proy():proy());};
bpr.onclick=()=>{const v=!bpr.classList.contains('on'),o=ojo();if(o&&o.classList.contains('on')!==v)o.click();if(v){if(root.PLOMOS39&&!PLOMOS39())PLOMOS39(true);if(root.PISO24&&PISO24.sup&&!PISO24.sup())PISO24.sup(true);}pinta();};

/* ---------- contenido de cada menú ---------- */
const V14=k=>Q(`.accs [data-v14="${k}"]`);
const MAPA=[
{id:'arc',ic:'📁',t:'Archivo',tip:'Datos del proyecto, abrir, guardar e importar',G:[
 ['📁 Datos del proyecto',[I('bpj'),I('bmap188')]],
 ['☁️ Proyecto del SGC',['bsg_sv','bsg_ab','bsg_as','bsg_vs','bsg_pd'].map(I)],
 ['💾 En este equipo',['bnw','bc','bs','bs2','brec_auto'].map(I)],
 ['📥 Importar',[I('bdx_in'),mini('⬇ Plantilla de datos','Plantilla de Excel para «Cargar datos»','Plantilla de datos de carga','xlsx'),I('bma85')]]]},
{id:'edi',ic:'✏️',t:'Edición',tip:'Seleccionar, mover, trazar, enterrar y fondos para calcar',G:[
 ['🖱️ Seleccionar, mover y girar',null,acc(/Selección, bloques y giro/)],
 ['📏 Trazado',null,acc(/Parámetros de trazado/)],
 ['🟫 Piso / terreno',null,I('pis24')],
 ['🖼️ Fondos para calcar',null,acc(/Fondos y planos/)]]},
{id:'vis',ic:'👁️',t:'Vista',tip:'Cómo se ve el dibujo: apariencia, qué mostrar, orientación y guías de flujo',G:[
 ['🎨 Apariencia y qué mostrar',[I('rep39'),I('annvisrow')],1],
 ['🧭 Orientación',[V14('front'),V14('side'),V14('back'),V14('azm90'),V14('azp90'),V14('elm'),V14('elp'),I('bvu99'),sube(V14('axes'),'label')],1],
 ['⇶ Guías de flujo',null,I('flu27a')],
 ['📐 Avanzado: ángulos de los ejes',[sube(I('axon'),'label'),...['axp','axx','axz','axkx','axkz'].map(i=>sube(I(i),'.axr')),sube(I('axg'),'label')],1]]},
{id:'cal',ic:'🧮',t:'Cálculo',tip:'Calcular, diseñar, revisar y comparar con las lecturas de campo',G:[
 ['🧮 Calcular y diseñar',['bcal','beq2','berm','bpid46'].map(I)],
 ['🛡️ Revisión',[I('baud'),I('bnlib'),mini('⬇ Plantilla de criterios','Plantilla de Excel para cargar normas propias en el auditor','Plantilla de criterios normativos','xlsx'),I('b3ch')]],
 ['📡 Datos de campo',['bsenp','breal47'].map(I)]]},
{id:'obr',ic:'🛠️',t:'Obra y mantenimiento',co:'Obra',tip:'Plan de la obra, seguridad, fichas y cronograma de mantenimiento',G:[
 ['🏗️ Obra',['bplan','bsst69'].map(I)],
 ['🛠️ Mantenimiento',['bfo66','bcrn','bcp174'].map(I)]]},
{id:'ent',ic:'📦',t:'Entregables',tip:'Lo que se entrega: costos, informes, planos, datos y video',G:[
 ['',[I('bpr86')]],
 ['📋 Cantidades y costos',['bz','blp76o'].map(I)],
 ['📄 Informes',[
  doc('Informe consolidado','Plano, memoria, mantenimiento, despiece, plan de trabajo y auditoría en un solo PDF.',[['pdf','Informe consolidado']]),
  doc('Despiece y costos','Materiales con cantidades y valores.',[['pdf','Despiece y costos'],['xlsx','Despiece y costos'],['json','Despiece · JSON de lectura']]),
  doc('Memoria de cálculo','Resultados del cálculo de flujo.',[['pdf','Memoria de cálculo'],['xlsx','Memoria de cálculo'],['json','Memoria de cálculo · JSON']]),
  doc('Informe de costos de producción','Propuesta económica con gráficos y sustento.',[['pdf','Informe de costos de producción','📄 Elaborar']]),
  doc('Plan de trabajo','Cronograma de la obra: fases, responsables y avance.',[['pdf','Plan de trabajo'],['xlsx','Plan de trabajo']]),
  doc('Plan SST y ATS','Permisos, EPP, matriz de peligros y ATS.',[['pdf','Plan SST y ATS'],['xlsx','Plan SST y ATS']]),
  doc('Cronograma de mantenimiento','Actividades de mantenimiento programadas.',[['pdf','Cronograma de mantenimiento'],['xlsx','Cronograma de mantenimiento'],['csv','Cronograma de mantenimiento']]),
  doc('Auditoría normativa','Cumplimiento frente a las normas cargadas.',[['pdf','Auditoría normativa'],['xlsx','Auditoría normativa']]),
  doc('Instrumentación y P&amp;ID','Plano P&amp;ID en PDF y señales, cables y presupuesto en Excel.',[['pdf','Plano P&ID e instrumentación','⚡ Abrir']])],1],
 ['📐 Planos y visor',[
  doc('Plano con cajetín','Hoja con marco, convenciones y cuadro de cantidades.',[['pdf','Plano PDF con cajetín']]),
  doc('Imagen del dibujo','Captura del plano actual.',[['png','Imagen del dibujo']]),
  doc('AutoCAD','Dibujo exportado para AutoCAD.',[['dxf','AutoCAD (DXF)']]),
  doc('Visor de solo lectura','Para que el cliente consulte sin editar.',[['html','Compartir solo lectura']])],1],
 ['📊 Datos',[
  doc('Datos de carga','Consumos del proyecto.',[['csv','Datos de carga']]),
  doc('Red dibujada','Tramos y nodos.',[['csv','Red dibujada']]),I('bkml188'),
  doc('Capacidad de ERM','Presiones, capacidad, apertura y estado.',[['csv','Capacidad de ERM · iteraciones']]),
  doc('Precios históricos','Precios unitarios con mediana, mínimo, máximo y fuente.',[['xlsx','Base de precios histórica']])],1],
 ['🎬 Presentación y video',null,acc(/Presentación, recorrido y video/)]]}];
/* repetidos o reemplazados: se quedan en el menú oculto, a propósito */
const REPETIDOS=['#bcap96','#sop67 input:not(#sop67col)','#img68v input','#bplm','#pis24s','#bcw48','#bpall','#bsim','#bsen','[data-v14=zin]','[data-v14=zout]','[data-v14=zfit]','[data-v14=z1]','[data-v14=az]','[data-v14=el]','[data-v14=azm]','[data-v14=azp]','[data-v14=lock]','[data-v14=iso]','[data-v14=plan]'];

/* ---------- armado ---------- */
const cierra=e=>{const d=e.closest('details.ac');if(d&&!d.dataset.pin)setTimeout(()=>{d.open=false;},60);};
const raton=e=>!e.pointerType||e.pointerType==='mouse';
function menu(m){
 const d=el('details','ac'+(m.co?' s185':''));d.id='c185'+m.id;
 d.innerHTML=`<summary data-ic="${m.ic}" title="${m.tip}">${m.co?`<span class="lg">${m.t}</span><span class="co">${m.co}</span>`:m.t} ▾</summary><div class="pl fl"><div class="plh"><b>${m.t}</b><button class="plp" type="button" title="Fijar: el menú no se cierra al elegir una opción ni al hacer clic fuera">📌</button><button class="plx" type="button" title="Cerrar">✕</button></div><div class="c185b"></div></div>`;
 const sm=d.firstChild,pl=d.lastChild,h=pl.firstChild,pb=h.querySelector('.plp');
 const cabe=()=>{const r=pl.getBoundingClientRect();pl.style.left=Math.max(4,Math.min(r.left,innerWidth-r.width-4))+'px';pl.style.top=Math.min(Math.max(r.top,0),innerHeight-36)+'px';};
 d.addEventListener('toggle',()=>{if(d.open){pinta();const r=sm.getBoundingClientRect();pl.style.left=r.left+'px';pl.style.top=(r.bottom+6)+'px';cabe();}else{delete d.dataset.pin;pb.classList.remove('on');}});
 pb.onclick=e=>{e.stopPropagation();const v=!d.dataset.pin;if(v)d.dataset.pin='1';else delete d.dataset.pin;pb.classList.toggle('on',v);};
 h.querySelector('.plx').onclick=e=>{e.stopPropagation();d.open=false;};
 let st=null;h.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=pl.getBoundingClientRect();st=[e.clientX-r.left,e.clientY-r.top];h.setPointerCapture(e.pointerId);e.preventDefault();});
 h.addEventListener('pointermove',e=>{if(st){pl.style.left=(e.clientX-st[0])+'px';pl.style.top=(e.clientY-st[1])+'px';}});['pointerup','pointercancel'].forEach(k=>h.addEventListener(k,()=>{if(st){st=null;cabe();}}));
 let a=0,c=0;sm.addEventListener('pointerenter',e=>{if(!raton(e))return;clearTimeout(c);a=setTimeout(()=>{if(!d.open)d.open=true;},140);});sm.addEventListener('pointerleave',()=>clearTimeout(a));
 d.addEventListener('pointerenter',e=>{if(raton(e))clearTimeout(c);});
 d.addEventListener('pointerleave',e=>{if(!raton(e))return;clearTimeout(a);if(d.dataset.pin)return;c=setTimeout(()=>{const f=D.activeElement;if(d.open&&!d.dataset.pin&&!d.matches(':hover')&&!(f&&d.contains(f)&&/INPUT|SELECT|TEXTAREA/.test(f.tagName)))d.open=false;},450);});
 m.d=d;m.c=pl.lastChild;m.S=m.G.map(([t,L,x])=>{
  if(!L){const s={f:x,t};s.hueco=el('i');s.hueco.hidden=true;m.c.appendChild(s.hueco);return s;}
  if(x){const s=plegable(el('details','acc',`<summary><span>${t}</span></summary><div class="accb"></div>`),m);m.c.appendChild(s);return{L,b:s.lastChild};}
  const b=el('div','g185',t?`<div class="v34sh">${t}</div>`:'');m.c.appendChild(b);return{L,b};});
 return d;}
/* al elegir una opción se cierra el menú, no la sección; en cada menú hay una sola sección abierta */
function plegable(a,m){a.dataset.c185='1';a.dataset.pin='1';a.open=false;a.style.display='';a.addEventListener('toggle',()=>{if(a.open)m.c.querySelectorAll(':scope>details.acc[open]').forEach(o=>{if(o!==a)o.open=false;});});return a;}
function recoge(){MAPA.forEach(m=>m.S.forEach(s=>{
 if(s.f){if(s.ok)return;const a=s.f();if(!a)return;s.ok=1;plegable(a,m);a.querySelector('summary').innerHTML=`<span>${s.t}</span>`;s.hueco.replaceWith(a);return;}
 const E=s.L.map(f=>f()).filter(Boolean);if(E.some(e=>e.parentNode!==s.b))E.forEach(e=>s.b.appendChild(e));}));
 const c=$('r39c'),p=$('bplm');if(c&&p&&bpr.parentNode!==c)p.after(bpr);
 if(p&&p.parentNode===c)$('c185rep').appendChild(p);
 const s=$('sop67'),so=$('bsop67');if(s&&so&&$('sop67col')&&!$('col185')){const w=el('label','col185','Color de los soportes ');w.id='col185';w.append($('sop67col'),$('sop67rc'));c.after(w);}
 const u=$('pis24s'),ul=u&&u.closest('label');if(ul&&ul.parentNode&&ul.closest('#pis24'))$('c185rep').appendChild(ul);
 const L=c&&c.previousElementSibling;if(L&&L.classList.contains('lb'))L.style.display='';
 const n=(i,t,h)=>{const b=$(i);if(b&&b.textContent!==t){b.textContent=t;b.title=h;}};
 n('bs','💾 Guardar copia completa (.json)','Copia local del dibujo con sus fondos (sin trazabilidad). Para el SGC usa ☁️ Guardar en el proyecto');n('bs2','💾 Guardar copia liviana (sin fondos)','Copia local solo de la red, sin imágenes de fondo');
 n('bcrn','📅 Cronograma de mantenimiento','Cronograma de actividades de mantenimiento');n('bz','📋 Despiece y costos','Cantidades, valores y presupuesto de materiales');}
/* acciones: el menú se cierra; interruptores y ajustes: sigue abierto */
MAPA.forEach(m=>menu(m));
const cap=$('captab'),rep=el('div');rep.id='c185rep';rep.hidden=true;oV.appendChild(rep);
const[arc,edi,vis,cal,obr,ent]=MAPA.map(m=>m.d);oV.before(arc,edi,vis);if(cap)cap.after(cal,obr,ent);else vis.after(cal,obr,ent);
const css=el('style');css.textContent=`#tb>details.ac.c185old,#btour,#bver{display:none!important}
#tb>#c185cal{margin-left:10px}#tb .s185 .co{display:none}@media(max-width:1500px){#tb .s185 .lg{display:none}#tb .s185 .co{display:inline}}#tb .c185b{width:100%;display:flex;flex-direction:column;gap:4px;min-width:0}#tb .g185{display:flex;flex-wrap:wrap;gap:5px;width:100%;margin-bottom:5px}#tb .g185 .v34sh{margin-top:2px}
#c185edi>.pl,#c185vis>.pl,#c185cal>.pl,#c185obr>.pl{width:330px;max-height:78vh;overflow:auto}#c185arc>.pl{width:min(470px,94vw);max-height:78vh;overflow:auto}#c185ent>.pl{width:min(520px,94vw);max-height:78vh;overflow:auto}
/* en celular el botón de los ejes de la barra inferior queda fuera de la pantalla: ahí sigue la casilla */
@media(min-width:761px){#c185vis label:has([data-v14=axes]){display:none!important}}
#c185ent #bpr86{width:100%}#c185ent .accb{display:block}.d185{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:6px 2px;border-bottom:1px solid var(--bd)}.d185:last-child{border-bottom:0}.d185 b{font-size:12.5px}.d185 p{margin:1px 0 0;font-size:11px;opacity:.75;line-height:1.35;white-space:normal}.d185>span{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}.d185 button{white-space:nowrap;font-size:12px;padding:4px 8px}
#c185ent details.acc>.accb>*{margin-bottom:5px}.col185{display:flex;gap:6px;align-items:center;font-size:12px}
#flu27a .fl27 label{display:block;font-size:12px;margin:5px 0}#flu27a .fl27 label select,#flu27a .fl27 label input[type=number]{width:100%;margin-top:2px}#flu27a .fl27 input[type=color]{width:46px;height:26px;vertical-align:middle;padding:0;border:none;background:none}#flu27a .fl27 input[type=range]{width:100%}#flu27a .fl27 .ck27{display:flex;gap:7px;align-items:flex-start;font-size:11.5px;line-height:1.3}#flu27a .fl27 .ck27 input{width:auto;margin-top:2px}#flu27a .fl27 .n27{font-size:10.5px;opacity:.65;margin:6px 0 0;line-height:1.35}`;
D.head.appendChild(css);
viejos.forEach(d=>{d.open=false;d.classList.add('c185old');});if(oP)oP.classList.add('c185old');
let k=0;recoge();const iv=setInterval(()=>{try{recoge();pinta();}catch(e){console.error('v185',e);}if(++k>60)clearInterval(iv);},500);
D.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#c185arc button,#c185cal button,#c185obr button');if(b&&!b.closest('.plh'))cierra(b);if(e.target.closest&&e.target.closest('#hudbar131'))setTimeout(pinta,0);},true);

/* ---------- versión: dentro de la Ayuda de Psinapsis ---------- */
const pg=$('gu182');if(pg&&$('bver')){const pon=()=>{const g=pg.querySelector('[data-e=desc]');if(g&&!pg.querySelector('.v185')){const b=el('button','v185','🏷️ Versión '+root.APP_VER);b.type='button';b.title='Registro de versiones y actualización';b.onclick=e=>{e.stopPropagation();$('bver').click();};g.parentNode.appendChild(b);}};new MutationObserver(pon).observe(pg,{childList:true,subtree:true});pon();}

/* ---------- la guía de uso nombra los menús nuevos ---------- */
const PRE='(?:👁️ |🛠️ |⚙️ |📋 |🧮 )?',SG='(?:Control|Gestión|Iteraciones|Operación(?: y mantenimiento)?|Parametrización)(?: ▾)? *[▸→›] *(?:<b>)?(?:(?:🧭 |🧮 |📋 |🛠️ )?(?:Proyecto y planeación|Planeación y cumplimiento|Cálculo y simulación|Iteraciones|Presupuesto e informes|Operación y mantenimiento|Memoria, resultados y flujo)(?: ▸ *|(?=[<.,;:)]|$)))?(?:<b>)?';
const R=(a,b,f)=>[new RegExp(a,f||'g'),b],V='(?:👁️ )?Vista(?: ▾)? *[▸→›] *(?:<b>)?';
const RT=[R('(?:Control|Gestión) ▸ Presupuesto e informes','Entregables'),R('Archivo ▸ Informes ▸','Entregables ▸ Informes ▸'),R('\\(barra superior o '+V+'Navegación[^)]*\\)','(barra vertical derecha)'),R('\\(barra superior o '+PRE+'(?:Control|Gestión) ▸ Proyecto y planeación\\)','(barra superior)'),R(PRE+'(?:Control|Gestión) ▸ (?:Proyecto y planeación|Planeación y cumplimiento)(?=[).,;<]|$)','Cálculo'),
 R('Iteraciones ▾ → ▶ Iterar(</b>)?','▶ Iterar$1 (en la pestaña del dibujo)'),R('\\((?:pestaña |🧮 )?Iteraciones\\)','(menú Cálculo)'),R('\\(Iteraciones o la paleta\\)','(paleta del diseñador)'),R('y en Iteraciones\\)','y en Cálculo)'),R('en 🧮 Iteraciones','en 🧮 Cálculo'),R('Archivo ▸ ⬇️ Descargas','Entregables'),R('Archivo ▸ Datos de carga','Archivo ▸ Importar'),
 R(V+'(?:⚙️ )?Parámetros de trazado y (?:🏷️ )?Anotaciones(?: y cajetín)?','Edición ▸ Trazado y Paleta del diseñador ▸ Anotaciones y cajetín'),R(V+'(?:🏷️ )?Anotaciones y cajetín','Paleta del diseñador ▸ 🏷️ Anotaciones y cajetín'),
 R(V+'Selección(?:, bloques y giro)?','Edición ▸ Seleccionar, mover y girar'),R(V+'(?:Fondos(?: y planos(?: de referencia)?)?|Cargar y administrar|Acoplar fondos)','Edición ▸ Fondos para calcar'),R(V+'⚙️ Parámetros de trazado','Edición ▸ Trazado'),R(V+'Presentación(?:, recorrido y video)?','Entregables ▸ Presentación y video'),R(V+'Capas y apariencia ▸ 🗂 Capas del usuario','Capas'),R(V+'(?:Capas y apariencia|Foco y secuencia de etiquetas)','Vista ▸ Apariencia y qué mostrar'),R(V+'(?:Isométrico ajustable)','Vista ▸ Avanzado'),R(V+'(?:Navegación(?:, zoom y orientación)?|Zoom y orientación polar)','Vista ▸ Orientación'),
 R('Archivo(?: ▾)? *[▸→] *(?:Descargas|Exportar) ▸ *','Entregables ▸ '),R('Archivo(?: ▾)? *[▸→] *(?:Descargas|Exportar)','Entregables'),R('Archivo(?: ▾)? *[▸→] *Informes y documentos(?: ▸ Informe consolidado)?','Entregables ▸ Informes'),R('Archivo(?: ▾)? *[▸→] *Dibujo, imagen y video','Entregables ▸ Planos y visor'),R('Archivo(?: ▾)? *[▸→] *(?:Hojas de cálculo(?: y datos)?)','Entregables ▸ Informes'),R('Archivo(?: ▾)? *[▸→] *AutoCAD \\(DXF\\)','Entregables ▸ Planos y visor ▸ AutoCAD'),R('Archivo(?: ▾)? *[▸→] *📅 Cronograma \\(Excel\\)','Entregables ▸ Informes ▸ Cronograma de mantenimiento (Excel)'),R('Archivo(?: ▾)? *[▸→] *📄 Datos en CSV','Entregables ▸ Datos'),
 R(PRE+SG+'((?:🧮 |🏭 |⚡ |📐 )?(?:Cálculo|Modelador de ERM|Capacidad de ERM|Instrumentación|Ecuaciones|Protección catódica))','Cálculo ▸ $1'),R(PRE+SG+'((?:🛡️ |📚 )?(?:Auditor normativo|Librería de normas))','Cálculo ▸ Revisión ▸ $1'),R(PRE+SG+'((?:📡 |📋 )?(?:Sensores en vivo|Panel de sensores|Modelo real))','Cálculo ▸ Datos de campo ▸ $1'),
 R(PRE+SG+'((?:📅 |🛠 |🦺 )?(?:Plan de trabajo|Plan SST|Fichas de trabajo|Cronograma|Mantenimiento))','Obra y mantenimiento ▸ $1'),R(PRE+SG+'((?:📋 |💲 |🚀 |📚 )?(?:Despiece|Lista de precios|Proceder|Informe))','Entregables ▸ $1'),R(PRE+SG+'(?:Inspector y recorrido|Recorrido automático|Grabar video)','Entregables ▸ Presentación y video'),
 R(PRE+SG+'(?:📁 )?(?:Registro del proyecto|Datos del proyecto|Proyecto)','Archivo ▸ Registro del proyecto'),R(PRE+SG+'(?:🟫 )?Piso / terreno','Edición ▸ Piso / terreno'),R(PRE+SG+'(?:⇶ )?Guías de flujo','Vista ▸ Guías de flujo')];
const ruta=v=>typeof v==='string'?(v.length>4e4?v:RT.reduce((a,[r,t])=>a.replace(r,t),v)):Array.isArray(v)?(/^(img|fig)$/.test(v[0])?v.map((x,i)=>i>1&&typeof x==='string'&&x.length<400?ruta(x):x):v.map(ruta)):v;
const NUEVO=[['p','La barra superior sigue el orden del trabajo, de izquierda a derecha. Los menús se abren al pasar el puntero o con un clic; 📌 los deja fijos y el encabezado los arrastra.'],['tbl',['Menú','Contenido'],[
 ['📁 Archivo','Registro del proyecto; abrir, guardar y versiones en el SGC; nuevo, abrir y copias en este equipo; cargar datos desde Excel e isométrico a mano alzada.'],
 ['✏️ Edición','Copiar, mover, tramo, red, bloques y giro; diámetro, material, presión, dirección y paso de lo que se traza; nivel del piso y enterrar; fondos para calcar.'],
 ['👁️ Vista','3D o CAD unifilar, tamaño, qué se muestra, orientación, guías de flujo y ángulos de los ejes.'],
 ['🗂 Capas','Grupos de tuberías y componentes. Una capa oculta también sale del cálculo y del despiece.'],
 ['🧮 Cálculo','Memoria de cálculo, ecuaciones, estación de regulación, instrumentación y P&ID; auditor, librería de normas y choques de tubos; sensores y modelo real frente al teórico.'],
 ['🛠️ Obra y mantenimiento','Plan de trabajo, plan SST y ATS, fichas de trabajo y cronograma de mantenimiento.'],
 ['📦 Entregables','Proceder, despiece, lista de precios, informes en todos sus formatos, planos, visor de solo lectura, datos, presentación, video y VR.'],
 ['💾 · 👥 · 🧠','Guardar, coworking y Psinapsis, donde están el Explorador, la Ayuda, el Conversor y el registro de versiones.']]],['p','La barra vertical derecha tiene zoom, pantalla completa, selección, giro, vistas, medir y buscar. La barra inferior tiene Deshacer, los ángulos, los ejes, el cubo, las líneas de proyección y los niveles.']];
try{MAN.forEach(s=>{if(/^2\. La interfaz/.test(s.t)){const f=s.b.filter(x=>/^(img|fig)$/.test(x[0]));s.b=[...NUEVO,...f];}else if(/versiones|historial/i.test(s.t))return;/* la historia se deja como ocurrió */else{const viejo=/Gestión reorganizada|menús|Organización|barra superior/i.test(s.t);if(viejo)s.b=[['p','<b>Los menús cambiaron en la versión 45.</b> Este capítulo describe una organización anterior; la actual está en «2. La interfaz».'],...s.b];if(!/Gestión reorganizada/i.test(s.t))s.b=s.b.map(ruta);}});$('hbd').innerHTML=manHTML();}catch(e){console.error('v185 guía',e);}
Object.assign(root.CINTA185,{recoge,ruta,REPETIDOS,viejos,MAPA});
})(window);
