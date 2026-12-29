/* ===== V44 · Dibujar desde Psinapsis =====
   Lleva al asistente el intérprete de «Dibujo por voz» (V61): las mismas órdenes, escritas o dictadas con su micrófono.
   · Una orden clara («dibuja 3 metros al norte», «agrega una válvula de bola») se reconoce sola.
   · Con el modo ✏️ encendido, todo lo que se escribe o dicta se toma como orden, igual que con el botón 🎙 del menú lateral.
   Las preguntas siguen su camino de siempre. Borrar solo se acepta con el modo encendido. */
(function(root){
'use strict';
const Q=root.PS79,D=root.V61voz,$=id=>document.getElementById(id);if(!Q||!D||!D.interpretar||!D.ejecutar||!Q.btn)return;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const llano=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
let MODO=false;
/* «puedes dibujar…», «por favor traza…» → la orden sola */
const cortes=/^(?:hola|claude|psinapsis|por favor|porfa|sofia|puedes?|podrias?|quiero|quisiera|necesito|me puedes?|ayudame a|ahora)[ ,]+(?=.)/;
const limpia=t=>{let s=llano(t).replace(/[¿?¡!]/g,' ').replace(/\s+/g,' ').trim(),a;do{a=s;s=s.replace(cortes,'');}while(s!==a);return s.replace(/[ ,]*por favor$/,'').replace(/^(dibuj|traz|pon|agreg|coloc|insert|instal)(?:ar|er)(?:me)?\b/,(m,r)=>r+(r==='pon'?'':'a')).replace(/^anad(?:ir|e)\b/,'agrega');};
/* diámetro escrito dentro del tramo: 1 1/2", 3/4 de pulgada, media pulgada… (V61 lo espera en una frase aparte) */
const FR={'media':'1/2','tres cuartos':'3/4','3 cuartos':'3/4','tres octavos':'3/8','cinco octavos':'5/8','un cuarto':'1/4','una':'1','un':'1','dos':'2','tres':'3','cuatro':'4','seis':'6','ocho':'8','diez':'10','una y media':'1 1/2','dos y media':'2 1/2','una y cuarto':'1 1/4','1.5':'1 1/2','1.25':'1 1/4','2.5':'2 1/2','0.5':'1/2','0.75':'3/4'};
function diametro(s){let d=null;s=s.replace(/pulgada y (media|cuarto)\b/g,'una y $1 pulgadas').replace(/(?:\b(?:de|en|a)\s+)?(?:diametro\s+(?:de\s+)?)?(\d+\s+\d\/\d|\d\/\d|\d+(?:[.,]\d+)?|una y media|dos y media|una y cuarto|media|tres cuartos|3 cuartos|tres octavos|cinco octavos|un cuarto|una|un|dos|tres|cuatro|seis|ocho|diez)\s*(?:de\s+)?(?:pulgadas?\b|pulg\b\.?|"|''|”)/g,(m,v)=>{const k=v.replace(',','.').replace(/\s+/g,' ');const x=FR[k]||k;if(d||!DM[x])return m;d=x;return' ';});return[s.replace(/\s+/g,' ').trim(),d];}
const interpreta=t=>{const[s,d]=diametro(limpia(t)),A=s?D.interpretar(s).A.filter(a=>!(d&&(a.k==='nada'||a.k==='dia'))):[];if(d)A.unshift({k:'dia',v:d});return A;};
const PREG=/^(que|cual|cuales|cuant[oa]s?|como|donde|cuando|por que|quien|hay|dime|explica|resum|abre|abrir|muestra|ver|presenta|preseta|revisa|si |es |esta |tiene)/,
 VERBO=/^(dibuja|traza|pon|agrega|coloca|inserta|instala)\b/,TRAZO=/^(tuberia|tubo|tramo|sube|baja|avanza|sigue|continua|a la |al |hacia|\d)/;
/* ¿es una orden? Sin el modo encendido solo se aceptan las que no dejan duda */
function orden(t){const s=limpia(t);if(!s)return null;
 if(MODO){return PREG.test(s)&&!VERBO.test(s)?null:interpreta(t);}
 if(PREG.test(s))return null;const v=VERBO.test(s);if(!v&&!TRAZO.test(s))return null;if(!v&&/[?¿]/.test(t))return null;
 const A=interpreta(t);if(A.some(a=>a.k==='del'||a.k==='undo'))return null;
 const medida=/\d ?(m|cm|mm|mts?)\b|metro/.test(s),tramo=medida&&A.some(a=>a.k==='tramo'&&a.L>0&&(a.d||v)),comp=v&&A.some(a=>a.k==='comp');return tramo||comp?A:null;}
/* si lo recién dibujado queda fuera de la parte visible (o detrás de la ventana del asistente), se desplaza la vista sin cambiar el zoom */
function aLaVista(){try{const n=sel&&sel.k==='n'&&N(sel.id);if(!n)return;const k=cv.getBoundingClientRect(),e=cv.width/k.width,w=document.querySelector('#ps79.open .win'),r=w&&w.getBoundingClientRect();let R=cv.width;if(r&&r.width&&r.left-k.left>260)R=(r.left-k.left)*e;const q=P(n.x,n.y,n.z),m=70*e;if(q[0]<m||q[0]>R-m||q[1]<m||q[1]>cv.height-m*1.6){V.ox+=R/2-q[0];V.oy+=cv.height/2-q[1];draw();}}catch(x){}}
const EJ='<p class="u79">Ejemplos: «tubería de 3/4" 3 metros al norte», «sube 1,5 metros y luego válvula de bola», «agrega una estufa de 9 kW», «desde N4, 2 metros al este».</p>';
/* punto de partida: siempre el que está seleccionado; si no hay ninguno y el plano ya tiene red, se pregunta en vez de adivinar */
const pide=(t,c)=>({h:`<p>${t}</p>`,c});
function partida(A){const i=A.findIndex(a=>a.k==='tramo'||a.k==='comp');if(i<0)return null;
 if(A.slice(0,i).some(a=>/^(desde|selTag|nuevo|fuente)/.test(a.k)))return null;if(!S.nodes.length)return null;
 const n=sel&&sel.k==='n'&&N(sel.id);if(!n)return pide('¿Desde qué punto? Seleccione uno en el dibujo y repita la orden, o escríbala así: «desde N4, 3 metros al norte».');
 if(A[i].k==='comp'&&n.type==='te'&&S.pipes.filter(p=>p.a===n.id||p.b===n.id).length>2)return pide('Ese punto es una derivación: al ubicar allí la pieza se perdería la te. Seleccione otro punto o trace primero un tramo.');
 A.unshift({k:'desdeSel'});return null;}
function dibuja(A){const falta=partida(A);if(falta)return falta;const h0=hist[hist.length-1],r=D.ejecutar(A),toco=hist[hist.length-1]!==h0,h1=hist[hist.length-1];aLaVista();
 const bien=r.hechos.length?`<p class="ok">✓ ${r.hechos.map(E).join(' · ')}</p>`:'',mal=r.avisos.length?`<p class="av">⚠ ${r.avisos.map(E).join(' · ')}</p>`:'';
 return{s:r.hechos.length?'dibujo':'no_entendi',h:(bien+mal||'<p>No logré interpretar esa orden de dibujo.</p>')+(r.hechos.length?'':EJ),
  a:toco?[Q.btn('↩️ Deshacer',b=>{b.disabled=true;if(hist[hist.length-1]===h1){undo();b.textContent='↩️ Deshecho';}else b.textContent='Ya hay cambios posteriores: use Ctrl+Z';})]:[],
  c:MODO?['3 metros al norte','Sube 2 metros','Válvula de bola','Terminar']:null};}
Q.antes=t=>{const A=orden(t);return A&&A.length?dibuja(A):null;};
/* modo ✏️: botón en la barra del asistente */
const css=document.createElement('style');css.textContent='#ps79.dib173 .bar{border-color:#3fbf6a;box-shadow:0 6px 24px #0009,0 0 0 2px #3fbf6a55 inset}#ps79 .bar #dib173.on{background:#1d5a2e;border-color:#3fbf6a}';document.head.appendChild(css);
const IN=$('ps79i'),mic=$('ps79mic'),box=$('ps79'),PH=IN.placeholder,b=document.createElement('button');b.id='dib173';b.className='ic';b.type='button';b.textContent='✏️';mic.before(b);
function modo(v){MODO=v==null?!MODO:!!v;b.classList.toggle('on',MODO);b.setAttribute('aria-pressed',MODO);box.classList.toggle('dib173',MODO);b.title=MODO?'Modo dibujo encendido: lo que escriba o dicte se dibuja. Clic para volver a las preguntas':'Dibujar con órdenes escritas o dictadas';IN.placeholder=MODO?'Orden: «3 metros al norte y luego válvula»…':PH;mic.title=MODO?'Dictar lo que desea dibujar':'Dictar la pregunta o la orden de dibujo';return MODO;}
b.onclick=()=>{modo();if(MODO)Q.abrir(true);IN.focus();};modo(false);
/* tema de ayuda: «¿puedes dibujar?», «modo dibujo» */
Q.regla('dibujar',/(puedes? dibujar|modo (de )?dibujo|dibujar por (ti|mi)|dibuja(r)? (con|desde) (psinapsis|el asistente|claude))/,()=>({h:'<p>Sí. Indique qué desea dibujar, por escrito o dictado con 🎙, y lo trazaré.</p>'+EJ+'<p class="u79">Con ✏️ encendido, todo lo que indique se toma como orden de dibujo.</p>',a:[Q.btn('✏️ Encender el modo dibujo',()=>modo(true))]}),1.4);
root.DIBPS={modo,orden,interpreta};
try{const v=(root.ISO_VER||[]).find(x=>x.v==='44');if(v)v.c.push('Psinapsis dibuja: escríbele o díctale «3 metros al norte», «agrega una válvula de bola» o «agrega una estufa de 9 kW». Con ✏️ todo lo que digas se toma como orden de dibujo.');}catch(e){}
})(window);
