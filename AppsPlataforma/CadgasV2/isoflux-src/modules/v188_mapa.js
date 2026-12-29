/* v188 · Ubicar el proyecto en el mapa (V45.7)
   Leaflet + OpenStreetMap, sin claves ni costo. Llena el mismo PJ.geo que ya usaban el levantamiento de campo y el KML:
     lat, lon  coordenada del origen (0,0) del dibujo      giro  grados, en sentido horario, del norte del dibujo al norte real
     ref       pieza que se ubicó                          dir   dirección aproximada, solo si la persona la pidió
   Leaflet se carga al abrir la ventana (isoflux-lib/). mapa.json permite apagar el mapa o las direcciones sin publicar otra versión.
   Nominatim: solo con un clic, nunca mientras se escribe, una consulta a la vez y con memoria de lo ya consultado. */
(function(root){
'use strict';
const D=document,$=i=>D.getElementById(i),C55=root.V55campo;if($('mapa188')||!C55||!C55.enuInv)return;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),RAD=Math.PI/180,say=m=>{try{bgToast(m);}catch(e){}};
let LF=null;const LIB='isoflux-lib/',CFG={mapa:true,direcciones:true,teselas:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',geocodificador:'https://nominatim.openstreetmap.org'};
const LOCAL=!/^https?:$/.test(location.protocol);/* OpenStreetMap exige saber desde qué sitio se piden las imágenes; un archivo suelto no lo dice */
const ok=(a,o)=>Number.isFinite(a)&&Number.isFinite(o)&&Math.abs(a)<=90&&Math.abs(o)<=180,f6=v=>(+v).toFixed(6);

/* ---------- geometría: planta del dibujo (x = este, −z = norte) ↔ coordenadas ---------- */
const gira=(e,n,g)=>{const a=(g||0)*RAD,c=Math.cos(a),s=Math.sin(a);return[e*c+n*s,-e*s+n*c];};
const ll=(G,x,z)=>{const q=gira(x,-z,G.giro),r=C55.enuInv({lat:G.lat,lon:G.lon,h:0},q[0],q[1],0);return[r[0],r[1]];};
/* origen del dibujo para que la pieza (x,z) caiga en lat,lon; la segunda pasada quita el error por la curvatura */
function origen(lat,lon,x,z,giro){let o={lat,lon,giro};for(let i=0;i<3;i++){const p=ll(o,x,z);o={lat:o.lat+lat-p[0],lon:o.lon+lon-p[1],giro};}return{lat:o.lat,lon:o.lon};}

/* ---------- ventana ---------- */
const css=D.createElement('style');css.textContent=`#mapa188{z-index:100004;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}#mapa188 .cu *{font-family:inherit}#mapa188 .pbx{width:min(1120px,96vw);height:min(720px,92vh);display:flex;flex-direction:column}
#mapa188 .cu{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 310px}#mapa188 .mp{position:relative;min-width:0;background:#0b1a2b}#mapa188 .lf{position:absolute;inset:0;z-index:0;font:12px Inter,system-ui,sans-serif}
#mapa188 .av{position:absolute;inset:0;display:none;place-items:center;text-align:center;padding:24px;font-size:14px;line-height:1.5;z-index:2}#mapa188 .av.on{display:grid}#mapa188 .av div{max-width:420px}
#mapa188 .ld{overflow:auto;padding:12px 14px;border-left:1px solid var(--bd);display:flex;flex-direction:column;gap:12px}#mapa188 .ld label{display:block;font-size:12px;opacity:.85;margin:0 0 4px}#mapa188 .ld input:not([type=range]),#mapa188 .ld select{width:100%;box-sizing:border-box;padding:7px 9px;font-size:13px}
#mapa188 .fi{display:flex;gap:6px}#mapa188 .fi input{flex:1;min-width:0}#mapa188 .fi button{white-space:nowrap}#mapa188 .no{font-size:11.5px;line-height:1.45;opacity:.75;margin:5px 0 0}#mapa188 .er{color:#ffb4a8;opacity:1}
#mapa188 .rs button{display:block;width:100%;text-align:left;white-space:normal;font-size:12.5px;line-height:1.35;padding:7px 9px;margin-top:5px}#mapa188 .co{font-size:13px;font-variant-numeric:tabular-nums}
#mapa188 .di{font-size:13px;line-height:1.45;margin:6px 0}#mapa188 input[type=range]{width:100%;box-sizing:border-box;margin:0;padding:0}#mapa188 .pi{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:6px}#mapa188 .pi button{flex:1 1 auto}#mapa188 .pr{background:#1d5fd8;border-color:#2f86e8;color:#fff;font-weight:600}
#mapa188 .lf canvas{background:none!important;border:0;border-radius:0;box-shadow:none;max-width:none}#mapa188 .leaflet-container a{color:#0b5cad}#mapa188 .leaflet-bar a{color:#222}#mapa188 .leaflet-control-attribution{font-size:11px;color:#222}
.p188{width:26px;height:36px}.p188 svg{display:block;filter:drop-shadow(0 2px 3px #0008)}.r188{background:#0a1322;color:#fff;border:0;font-size:12px;padding:3px 7px}.r188::before{display:none}
#bkml188 button{white-space:nowrap}
@media(orientation:landscape){html.movil #mapa188 .pbx{width:100vw;height:100dvh;border-radius:0}html.movil #mapa188 .cu{grid-template-columns:minmax(0,1fr) min(300px,42vw)}}@media(max-width:760px) and (orientation:portrait),(max-width:760px) and (min-height:601px){#mapa188 .pbx{width:100vw;height:100dvh;border-radius:0}#mapa188 .cu{grid-template-columns:1fr;grid-template-rows:46% minmax(0,1fr)}#mapa188 .ld{border-left:0;border-top:1px solid var(--bd)}}`;D.head.appendChild(css);
const ov=D.createElement('div');ov.className='ov';ov.id='mapa188';ov.innerHTML=`<div class="pbx"><header><b style="flex:1">🗺️ Ubicar el proyecto en el mapa</b><button type="button" id="m188x" title="Cerrar" aria-label="Cerrar">✕</button></header><div class="cu"><div class="mp"><div class="lf"></div><div class="av"><div></div></div></div><div class="ld">
<div class="bu"><label for="m188q">Buscar dirección, barrio o lugar</label><div class="fi"><input id="m188q" type="search" autocomplete="off" placeholder="Zona industrial, Itagüí"><button type="button" id="m188b">Buscar</button></div><div class="rs"></div></div>
<div><label for="m188c">Coordenada o enlace de Google Maps</label><div class="fi"><input id="m188c" autocomplete="off" placeholder="4.6097, -74.0817"><button type="button" id="m188g" title="Usa el GPS de este equipo">📍 Mi ubicación</button></div><p class="no ce"></p></div>
<div class="re"><label for="m188n">Pieza que queda en ese punto</label><select id="m188n"></select></div>
<div class="gi"><label for="m188r">Giro del dibujo: <output id="m188o">0</output>°</label><input id="m188r" type="range" min="0" max="359" step="1" value="0"><p class="no">Gira hasta que las tuberías queden como en la obra. Con 0°, el norte del dibujo es el norte del mapa.</p></div>
<div class="dr"><button type="button" id="m188d">Consultar dirección aproximada</button><div class="di"></div><button type="button" id="m188u" hidden>Usar como ubicación del proyecto</button><p class="no nd">Al consultar o buscar, esa coordenada o ese texto se envía a OpenStreetMap. La dirección es la del lugar registrado más cercano: verifícala.</p></div>
<div class="pi"><button type="button" class="pr" id="m188s">Guardar ubicación</button><button type="button" id="m188k">🌍 KML</button><button type="button" id="m188z">Quitar ubicación</button></div></div></div></div>`;D.body.appendChild(ov);
const q=s=>ov.querySelector(s);
let mapa=null,capa=null,pin=null,red=null,A={},T={lat:null,lon:null,giro:0,ref:null,dir:null};/* T: lo que se está ajustando; solo pasa a PJ.geo al guardar */
const pieza=()=>T.ref&&N(T.ref)||null,xz=()=>{const n=pieza();return n?[n.x,n.z]:[0,0];},puesto=()=>ok(T.lat,T.lon);
const geoT=()=>Object.assign(origen(T.lat,T.lon,...xz(),T.giro),{giro:T.giro});
const aviso=h=>{const a=q('.av');a.classList.toggle('on',!!h);a.firstChild.innerHTML=h||'';};
const nota=(m,err)=>{const e=q('.ce');e.textContent=m||'';e.classList.toggle('er',!!err);};

function libreria(){return LF?Promise.resolve():new Promise((si,no)=>{const l=D.createElement('link');l.rel='stylesheet';l.href=LIB+'leaflet-1.9.4/leaflet.css';D.head.appendChild(l);const s=D.createElement('script');s.src=LIB+'leaflet-1.9.4/leaflet.js';s.onload=()=>{LF=root.L.noConflict();si();};s.onerror=()=>{s.remove();no(new Error('sin librería'));};D.head.appendChild(s);});}
async function ajustes(){if(LOCAL)return;try{const r=await fetch(LIB+'mapa.json',{cache:'no-store'});if(r.ok)Object.assign(CFG,await r.json());}catch(e){}}
async function monta(){
 if(LOCAL||!CFG.mapa){aviso(LOCAL?'<b>El mapa se ve desde el Hub de Ingeniería</b><br>OpenStreetMap no entrega imágenes a un archivo abierto desde el equipo. Aquí puedes escribir o pegar la coordenada, girar el dibujo y guardar.':'<b>El mapa está apagado por ahora</b><br>Puedes escribir o pegar la coordenada y guardar.');return;}
 aviso(mapa?'':'Cargando el mapa…');
 try{await libreria();}catch(e){aviso('<b>No se pudo cargar el mapa</b><br>Revisa la conexión a internet y vuelve a abrir esta ventana. También puedes escribir la coordenada.');return;}
 aviso('');const L=LF;
 if(!mapa){mapa=L.map(q('.lf'),{preferCanvas:true,zoomControl:true}).setView([4.6,-74.1],6);mapa.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  let mal=0;capa=L.tileLayer(CFG.teselas,{maxZoom:21,maxNativeZoom:19,attribution:'© colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(mapa);
  capa.on('tileerror',()=>{if(++mal===6)nota('Algunas imágenes del mapa no cargaron. Revisa la conexión a internet.',1);});
  L.control.scale({imperial:false}).addTo(mapa);red=L.layerGroup().addTo(mapa);mapa.on('click',e=>pon(e.latlng.lat,e.latlng.wrap().lng));
  new ResizeObserver(()=>mapa.invalidateSize()).observe(q('.mp'));}
 mapa.invalidateSize();encuadra();pinta();}
function encuadra(){if(!mapa)return;if(!puesto()){mapa.setView([4.6,-74.1],6);return;}
 const G=geoT(),P=S.nodes.map(n=>ll(G,n.x,n.z));if(P.length>1)mapa.fitBounds(LF.latLngBounds(P).pad(.35),{maxZoom:20});else mapa.setView([T.lat,T.lon],18);}
const COL=m=>{try{return MC[m]||'#1d5fd8';}catch(e){return'#1d5fd8';}};
function pinta(){
 q('#m188o').textContent=T.giro;q('#m188r').value=T.giro;const p=puesto();if(D.activeElement!==q('#m188c'))q('#m188c').value=p?f6(T.lat)+', '+f6(T.lon):'';
 ['#m188s','#m188d'].forEach(s=>q(s).disabled=!p);q('#m188k').disabled=!p||!S.nodes.length;q('#m188z').hidden=!PJ.geo;q('.re').hidden=q('.gi').hidden=!S.nodes.length;
 q('.bu').hidden=q('.dr').hidden=LOCAL||!CFG.direcciones;q('.di').textContent=T.dir?'≈ '+T.dir:'';q('#m188u').hidden=!T.dir||T.dir===PJ.ubic;
 if(!mapa||!red)return;red.clearLayers();if(!p){if(pin){pin.remove();pin=null;}return;}
 const L=LF,G=geoT();S.pipes.forEach(t=>{const a=N(t.a),b=N(t.b);if(!a||!b)return;const l=[ll(G,a.x,a.z),ll(G,b.x,b.z)];red.addLayer(L.polyline(l,{color:'#0b1a2b',weight:9,opacity:.95,interactive:false}));});
 S.pipes.forEach(t=>{const a=N(t.a),b=N(t.b);if(a&&b)red.addLayer(L.polyline([ll(G,a.x,a.z),ll(G,b.x,b.z)],{color:COL(t.mat),weight:5,interactive:false}));});
 if(!pin){pin=L.marker([T.lat,T.lon],{draggable:true,autoPan:true,title:'Arrastra para ajustar el punto',icon:L.divIcon({className:'p188',iconSize:[26,36],iconAnchor:[13,35],html:'<svg viewBox="0 0 26 36" width="26" height="36"><path d="M13 35C13 35 25 20 25 12.500A12 12 0 0 0 1 12.500C1 20 13 35 13 35Z" fill="#f59e0b" stroke="#fff" stroke-width="2"/><circle cx="13" cy="12.500" r="4.500" fill="#fff"/></svg>'})}).addTo(mapa);
  pin.on('drag',()=>{const c=pin.getLatLng();mueve(c.lat,c.lng);});}
 else pin.setLatLng([T.lat,T.lon]);
 const n=pieza();if(pin.getTooltip())pin.unbindTooltip();if(n)pin.bindTooltip(E(n.tag||n.id),{permanent:true,direction:'right',offset:[12,-22],className:'r188'});}
function mueve(a,o){T.lat=+a.toFixed(7);T.lon=+o.toFixed(7);T.dir=null;pinta();}
function pon(a,o,ver){if(!ok(a,o))return;nota('');mueve(a,o);if(ver)encuadra();}
function piezas(){const s=q('#m188n'),v=S.nodes.filter(n=>n.type!=='te'||n.src||(typeof sel!=='undefined'&&sel&&sel.id===n.id)||n.id===T.ref),r=v.length?v:S.nodes.slice(0,1);
 s.innerHTML=r.map(n=>`<option value="${E(n.id)}">${E(n.tag||n.id)}${n.src?' · fuente':n.eq&&n.eq.nombre?' · '+E(n.eq.nombre):typeof TY!=='undefined'&&TY[n.type]?' · '+E(TY[n.type]):''}</option>`).join('');s.value=T.ref||'';}

/* ---------- Nominatim ---------- */
const memo={};let turno=Promise.resolve(),ult=0;
function pide(ruta){const u=CFG.geocodificador+ruta;if(memo[u])return Promise.resolve(memo[u]);
 const r=turno.then(async()=>{const f=1100-(Date.now()-ult);if(f>0)await new Promise(k=>setTimeout(k,f));ult=Date.now();const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{const x=await fetch(u,{signal:c.signal,credentials:'omit'});if(!x.ok)throw new Error('HTTP '+x.status);return memo[u]=await x.json();}finally{clearTimeout(t);}});turno=r.catch(()=>{});return r;}
function corta(r){const a=r.address||{},v=(...k)=>k.map(x=>a[x]).find(x=>x&&!/^UPZs/.test(x))/* en Bogotá OSM agrupa los barrios bajo «UPZs de Bogotá», que no es un lugar */,L=[a.road?a.road+(a.house_number?' '+a.house_number:''):r.name,v('neighbourhood','quarter','suburb','hamlet'),v('city','town','village','municipality','county'),a.state,a.country];
 const s=L.filter((x,i)=>x&&!L.slice(0,i).some(y=>y&&(y===x||y.startsWith(x)))&&!(i===3&&L[2]&&x.startsWith(L[2].split(' ')[0])));return s.join(', ')||r.display_name||'';}
async function ocupa(b,fn){const t=b.textContent;b.disabled=true;b.textContent='Consultando…';try{await fn();}finally{b.textContent=t;b.disabled=false;}}
q('#m188d').onclick=e=>ocupa(e.currentTarget,async()=>{const a=T.lat,o=T.lon;try{const r=await pide(`/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=es&lat=${f6(a)}&lon=${f6(o)}`);if(T.lat!==a||T.lon!==o)return;
 if(r.error){q('.di').textContent='OpenStreetMap no tiene una dirección cerca de este punto.';return;}T.dir=corta(r);pinta();}catch(x){q('.di').textContent='No se pudo consultar la dirección. Intenta de nuevo en un momento.';}});
const busca=()=>{const t=q('#m188q').value.trim(),R=q('.rs');if(!t)return;ocupa(q('#m188b'),async()=>{try{const r=await pide('/search?format=jsonv2&limit=5&addressdetails=1&accept-language=es&q='+encodeURIComponent(t));
 R.innerHTML=r.length?'':'<p class="no">No encontré ese lugar. Prueba con el barrio y la ciudad, sin el número de la placa.</p>';r.forEach(x=>{const b=D.createElement('button');b.type='button';b.textContent=x.display_name;b.onclick=()=>{R.innerHTML='';if(mapa)mapa.setView([+x.lat,+x.lon],18);if(mapa)nota('Ahora haz clic en el punto exacto de la instalación.');else pon(+x.lat,+x.lon);};R.appendChild(b);});}
 catch(e){R.innerHTML='<p class="no er">No se pudo buscar. Intenta de nuevo en un momento.</p>';}});};
q('#m188b').onclick=busca;q('#m188q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();busca();}};

/* ---------- controles ---------- */
const lee=()=>{const t=q('#m188c').value.trim();if(!t)return;const v=root.COORD188(t);if(v)pon(v.lat,v.lon,1);else nota('No reconocí la coordenada. Ejemplo: 4.6097, -74.0817',1);};
q('#m188c').onchange=lee;q('#m188c').onkeydown=e=>{if(e.key==='Enter')lee();};
q('#m188g').onclick=e=>{const b=e.currentTarget;if(!navigator.geolocation){nota('Este navegador no permite leer la ubicación.',1);return;}b.disabled=true;navigator.geolocation.getCurrentPosition(p=>{b.disabled=false;pon(p.coords.latitude,p.coords.longitude,1);nota('Precisión del GPS: ±'+Math.round(p.coords.accuracy)+' m.');},()=>{b.disabled=false;nota('No se pudo leer la ubicación. Revisa el permiso del navegador.',1);},{enableHighAccuracy:true,timeout:15000});};
q('#m188n').onchange=e=>{T.ref=e.target.value;pinta();};q('#m188r').oninput=e=>{T.giro=+e.target.value;pinta();};
q('#m188u').onclick=()=>{if(PJ.ubic&&PJ.ubic!==T.dir&&!confirm('La ubicación escrita en el proyecto es:\n\n'+PJ.ubic+'\n\n¿Reemplazarla por la dirección aproximada?\n\n'+T.dir))return;PJ.ubic=T.dir;toca();try{pjBrand();}catch(e){}pinta();say('📍 La dirección quedó en los datos del proyecto.');};
/* la copia automática y el aviso de «sin guardar» solo miran S: esta marca les avisa que cambió la ubicación */
const toca=()=>{S.ubic188=Date.now();try{V18auto.auto(true);}catch(e){}};
function guarda(){if(!puesto())return false;const o=geoT();PJ.geo={lat:o.lat,lon:o.lon,sis:'WGS84 (mapa)',origen:T.ref||'origen del dibujo',giro:T.giro,ref:T.ref||null,fecha:new Date().toISOString()};if(T.dir)PJ.geo.dir=T.dir;toca();pinta();return true;}
q('#m188s').onclick=()=>{if(guarda()){cierra();say('📍 Ubicación guardada en el proyecto. Guarda el archivo para conservarla.');}};
q('#m188k').onclick=()=>{if(guarda())C55.kml();};
q('#m188z').onclick=()=>{if(!confirm('¿Quitar la ubicación de este proyecto?'))return;delete PJ.geo;toca();T={lat:null,lon:null,giro:0,ref:T.ref,dir:null};pinta();if(mapa)encuadra();say('Ubicación quitada.');};
const cierra=()=>ov.classList.remove('on');q('#m188x').onclick=cierra;ov.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')cierra();});
async function abrir(){
 if(root.closeAc)try{closeAc();}catch(e){}const G=PJ.geo,s=typeof sel!=='undefined'&&sel&&sel.k==='n'&&N(sel.id),f=S.nodes.find(n=>n.src)||S.nodes.find(n=>n.type!=='te')||S.nodes[0];
 T={lat:null,lon:null,giro:0,ref:null,dir:null};
 if(G&&ok(G.lat,G.lon)){const n=(G.ref&&N(G.ref))||(G.origen&&N(G.origen))||f;T.giro=+G.giro||0;T.ref=n?n.id:null;const p=ll(G,n?n.x:0,n?n.z:0);T.lat=p[0];T.lon=p[1];T.dir=G.dir||null;}
 else{const n=s||f;T.ref=n?n.id:null;}
 nota('');q('.rs').innerHTML='';q('#m188q').value='';piezas();ov.classList.add('on');pinta();await ajustes();await monta();pinta();}

/* ---------- accesos: v185 los lleva a Archivo y a Entregables ---------- */
const tb=$('tb');if(tb){const caja=D.createElement('div');caja.hidden=true;const b=D.createElement('button');b.type='button';b.id='bmap188';b.textContent='🗺️ Ubicar en el mapa';b.title='Marca en el mapa dónde queda la instalación y guarda la coordenada en el proyecto';b.onclick=abrir;
 const k=D.createElement('div');k.className='d185';k.id='bkml188';k.innerHTML='<div><b>Google Earth</b><p>Red ubicada en su coordenada real.</p></div><span><button type="button" title="Descargar la red en KML">⬇ KML</button></span>';k.querySelector('button').onclick=()=>{if(PJ.geo&&ok(PJ.geo.lat,PJ.geo.lon))C55.kml();else{say('Primero ubica el proyecto en el mapa.');abrir();}};
 caja.append(b,k);tb.appendChild(caja);try{CINTA185.recoge();}catch(e){}}

/* ---------- Psinapsis ---------- */
const PS=root.PS79;if(PS&&PS.regla){const QUE='(?:proyecto|obra|instalacion|dibujo|red)';
 PS.regla('mapa188',new RegExp(`\\b(coordenadas?|georreferenci\\w*|google earth|kml)\\b|\\b(direccion|ubicacion|mapa)\\b.*\\b${QUE}\\b|\\b${QUE}\\b.*\\bmapa\\b|\\bdonde (queda|esta|se ubica|es)( ubicad[oa])? (el|la|este|esta|mi) ${QUE}\\b|\\bdireccion aproximada\\b`),()=>{
  const G=PJ.geo,bo=PS.btn(G?'🗺️ Ver en el mapa':'🗺️ Ubicar en el mapa',abrir);
  if(!G||!ok(G.lat,G.lon))return{s:'respuesta',h:`<p>${PJ.ubic?'Los datos del proyecto dicen: <b>'+E(PJ.ubic)+'</b>. ':''}Este proyecto todavía no tiene un punto en el mapa.</p>`,a:[bo]};
  const n=G.ref&&N(G.ref),p=n?ll(G,n.x,n.z):[G.lat,G.lon];
  return{s:'ubicacion',h:`<p>${n?'<b>'+E(n.tag||n.id)+'</b> está en':'El proyecto está en'} <b>${f6(p[0])}, ${f6(p[1])}</b>${G.giro?', con el dibujo girado '+G.giro+'°':''}.</p>${G.dir?'<p>Dirección aproximada: <b>'+E(G.dir)+'</b> (OpenStreetMap). Verifíquela antes de usarla en un documento.</p>':'<p>Aún no se ha consultado la dirección; puede solicitarla en la ventana del mapa.</p>'}${PJ.ubic&&PJ.ubic!==G.dir?'<p>Ubicación escrita en el proyecto: '+E(PJ.ubic)+'.</p>':''}`,a:[bo,PS.btn('🌍 Descargar KML',()=>C55.kml())]};},2.2);}
/* ---------- guía de uso ---------- */
try{const n=Math.max(...MAN.map(s=>parseInt(s.t,10)||0))+1;MAN.push({t:n+'. Ubicar el proyecto en el mapa (V45.7)',b:[
 ['p','<b>Archivo ▸ 🗺️ Ubicar en el mapa</b> muestra la red, con sus medidas, sobre un mapa de OpenStreetMap.'],
 ['ul',['<b>Encuentra el sitio</b>: busca por barrio y ciudad, pega una coordenada o un enlace de Google Maps, o usa 📍 Mi ubicación.','<b>Marca el punto</b>: haz clic en el mapa o arrastra el marcador. En «Pieza que queda en ese punto» elige qué elemento de la red está ahí.','<b>Gira el dibujo</b> hasta que las tuberías queden como en la obra.','<b>Guardar ubicación</b> deja la coordenada en el proyecto. <b>🌍 KML</b> la guarda y descarga la red para Google Earth; también está en Entregables ▸ Datos.','<b>Dirección aproximada</b> (opcional): al pedirla, la coordenada se envía a OpenStreetMap. Es la del lugar registrado más cercano: verifícala.']],
 ['p','El mapa necesita internet y se ve desde el Hub de Ingeniería, no desde un archivo descargado. Pregúntale a Psinapsis «¿dónde queda el proyecto?».']]});$('hbd').innerHTML=manHTML();}catch(e){console.error('v188 guía',e);}
root.MAPA188={abrir,ll,origen,estado:()=>Object.assign({},T,{mapa:!!mapa}),get leaflet(){return mapa;}};
})(window);
