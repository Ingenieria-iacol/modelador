/* ===== V44 · Fichas de propiedades coherentes con el dibujo y el despiece =====
   · Lo que depende de la tubería (material, conexión) parte en «Según la tubería» y muestra el valor real; si se elige
     otro, el dibujo 3D y el despiece lo usan. El material y la unión se leen de ISO_RENDER.resuelto: una sola fuente.
   · Un dato que nadie ha llenado aparece «Sin especificar», no como si se hubiera elegido.
   · Piezas de oxígeno, manifold, tanque criogénico, caja de zona y alarma tienen ficha y nombre propios.
   · El encabezado de la ficha muestra la misma pieza 3D del dibujo.
   · Al cambiar material o diámetro de una tubería, sus componentes la siguen.
   Los precios unitarios ya asignados se conservan aunque la descripción del renglón haya mejorado. */
(function(){
'use strict';
if(typeof NSP==='undefined'||typeof NST==='undefined'||!window.ISO_RENDER)return;
const R3=window.ISO_RENDER,dato=R3.dato,SEG='Según la tubería',SIN='Sin especificar';
const E=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
/* data-v59 evita que se agregue «No aplica» donde no tiene sentido */
const SEL=(k,l,v,ops)=>{const L=ops.map(o=>Array.isArray(o)?o:[o,o]);if(v&&!L.some(o=>o[0]===v))L.push([v,v]);return`<label>${l}</label><select data-k="${k}" data-v59="1">${L.map(o=>`<option value="${E(o[0])}" ${o[0]===v?'selected':''}>${E(o[1])}</option>`).join('')}</select>`;};
const NUM=(k,l,v,ph)=>`<label>${l}</label><input data-k="${k}" type="number" min="0" step="any" value="${E(v||'')}" placeholder="${E(ph||'')}">`;
const TXT=(k,l,v,ph)=>`<label>${l}</label><input data-k="${k}" value="${E(v||'')}" placeholder="${E(ph||'')}">`;
const MARCA=s=>TXT('s_marca','Marca / modelo',s.marca);
const NOTA=t=>`<div style="font-size:11px;opacity:.75;margin:3px 0 0">${t}</div>`;
const nodo=()=>{try{return so()||{};}catch(e){return{};}},res=n=>{try{return R3.resuelto(n)||{};}catch(e){return{};}};
/* valor real si la ficha queda en «Según la tubería» */
const auto=(n,k)=>{const c=Object.assign({},n,{sp:Object.assign({},n.sp,{[k]:''})});return res(c);};
const segun=x=>[SEG,x?`${SEG} · ${x}`:SEG];
const CUERPO=(s,n,L,l)=>SEL('s_cuerpo',l||'Material del cuerpo',s.cuerpo||SEG,[segun(auto(n,'cuerpo').cuerpo),...L]);
const CONX=(k,l,s,n,L)=>SEL('s_'+k,l,s[k]||SEG,[segun(auto(n,k).union),...L]);

/* ---------- formularios ---------- */
NSP.union=(s,n)=>CONX('tipo','Tipo de unión',s,n,['Roscada (niple)','Soldada (a tope / socket)','Soldada por capilaridad (cobre)','Prensada (press-fit)','Abocinada (flare)','Compresión (PE-AL-PE)','Electrofusión (PE)','Termofusión (PE)','Ranurada (tipo Victaulic)','Mecánica'])
 +CUERPO(s,n,['Acero galvanizado','Acero al carbón','Hierro dúctil','Latón','Bronce','Cobre','Acero inoxidable','PE 100'])
 +SEL('s_clase','Clase / presión',s.clase||SIN,[SIN,'150#','300#','3000#','PN10','PN16'])+SEL('s_norma','Norma',s.norma||SIN,[SIN,'ASME B16.11','ISO 8085 (PE)','Otra'])+MARCA(s);
NSP.union_u=(s,n)=>SEL('s_conx','Conexión de la unión universal',s.conx||'Roscada',['Roscada','Soldada (socket weld)','Bridada'])
 +CUERPO(s,n,['Hierro maleable galvanizado','Acero forjado','Latón','Bronce','Acero inoxidable'])
 +SEL('s_pu','Unidad de presión',s.pu||'psi',['psi','bar','mbar','kPa'])+NUM('s_pmax','Presión máx. de trabajo',s.pmax)
 +SEL('s_norma','Norma',s.norma||SIN,[SIN,'ASME B16.39','ISO 49','Otra'])+MARCA(s);
NSP.brida=s=>SEL('s_conf','Configuración',s.conf||'Par de bridas',['Par de bridas','Brida simple'])
 +SEL('s_tipo','Tipo de brida',s.tipo||'Cuello soldable (WN)',['Cuello soldable (WN)','Deslizante (SO)','Roscada','Loca (lap joint)','Aislante dieléctrica'])
 +SEL('s_clase','Clase / presión nominal',s.clase||SIN,[SIN,'150#','300#','600#','PN10','PN16','PN25'])+SEL('s_norma','Norma',s.norma||SIN,[SIN,'ASME B16.5','EN 1092-1','ASME B16.47','Otra'])
 +SEL('s_cara','Cara',s.cara||SIN,[SIN,'RF (cara realzada)','FF (cara plana)'])+SEL('s_emp','Empaque',s.emp||SIN,[SIN,'Grafito','NBR','PTFE','Fibra comprimida'])+MARCA(s);
const TER=(s,n)=>SEL('s_rosca','Extremo roscado',s.rosca||'NPT',['NPT','BSP (ISO 7)','Soldar (socket)'])+CUERPO(s,n,['Bronce','Latón','Acero galvanizado','Acero inoxidable'])
 +NOTA(`Se une al tubo por: <b>${E(res(n).union||'—')}</b>`)+MARCA(s);
NSP.term_m=NSP.term_h=TER;
NSP.tapon_m=(s,n)=>SEL('s_rosca','Rosca del tapón',s.rosca||'NPT',['NPT','BSP (ISO 7)'])+SEL('s_cabeza','Cabeza',s.cabeza||'Hexagonal',['Hexagonal','Cuadrada','Hexagonal interior (Allen)'])
 +CUERPO(s,n,['Acero galvanizado','Acero al carbón','Latón','Bronce','Acero inoxidable'])+MARCA(s);
NSP.tapon_h=(s,n)=>CONX('rosca','Conexión',s,n,['NPT','BSP (ISO 7)','Soldable (socket)','Electrofusión (PE)'])+CUERPO(s,n,['Acero galvanizado','Acero al carbón','Latón','Bronce','Acero inoxidable','PE 100','Cobre'])+MARCA(s);
NSP.reduccion=(s,n)=>SEL('s_tipo','Tipo de reducción',s.tipo||'Concéntrica',['Concéntrica','Excéntrica','Buje (bushing)','Copa (reducción roscada)','Brida reductora'])
 +CONX('conx','Conexión',s,n,['Roscada','Soldada','Soldada por capilaridad (cobre)','Prensada (press-fit)','Bridada','Electrofusión (PE)'])
 +CUERPO(s,n,['Acero galvanizado','Acero al carbón','Latón','Bronce','Cobre','Acero inoxidable','PE 100'])+MARCA(s);
NSP.tee_red=(s,n)=>{let d='';try{d=redTxt(n);}catch(e){}return NOTA('Diámetros conectados: <b>'+E(d)+'</b>')+CONX('conx','Conexión',s,n,['Roscada','Soldable (socket weld)','A tope (butt weld)','Soldada por capilaridad (cobre)','Prensada (press-fit)','Electrofusión (PE)'])
 +CUERPO(s,n,['Hierro maleable galvanizado','Acero al carbón forjado','Latón','Acero inoxidable','Cobre','PE 100'])+MARCA(s);};
{const f=NSP.alivio;NSP.alivio=(s,n)=>f(s,n).replace(/<label>Tipo<\/label><select[\s\S]*?<\/select>/,()=>SEL('s_tipo','Tipo',s.tipo||'Resorte (PSV)',['Resorte (PSV)','Piloto operada','Alivio interno del regulador (token)','PSV de oxígeno']));}

/* válvula, medidor y regulador: se ajusta la ficha original para no perder sus campos */
if(window.REG_T&&!REG_T.some(x=>x[0]==='Regulador de línea O₂'))REG_T.push(['Regulador de línea O₂','Regulador de línea de O₂','Reduce la presión de la central a la presión de distribución (≈ 4 bar). Cuerpo y asientos limpios para oxígeno']);
const caja=h=>{const d=document.createElement('div');d.innerHTML=h;return d;};
const quita=(d,k,re,v)=>{const x=d.querySelector(`[data-k="${k}"]`);if(x)[...x.options].forEach(o=>{if(re.test(o.text)&&o.value!==v)o.remove();});};
const cambia=(d,k,h)=>{const x=d.querySelector(`[data-k="${k}"]`);if(!x)return;const l=x.previousElementSibling;if(l&&l.tagName==='LABEL')l.remove();x.insertAdjacentHTML('beforebegin',h);x.remove();};
const CAL={Diafragma:[1.6,100],Rotativo:[10,1000],Turbina:[65,16000]},GS=['G1.6','G2.5','G4','G6','G10','G16','G25','G40','G65','G100','G160','G250','G400','G650','G1000','G1600','G2500','G4000','G6500','G10000','G16000'];
const spx0=window.spx;
window.spx=function(o){
 const h0=spx0.apply(this,arguments);if(!o||!/^(valvula|medidor|regulador)$/.test(o.type))return h0;
 const s=o.sp||{},d=caja(h0),m=()=>d.querySelector('[data-k="s_marca"]');
 if(o.type==='valvula'){const L=m()&&m().previousElementSibling,add=x=>L?L.insertAdjacentHTML('beforebegin',x):d.insertAdjacentHTML('beforeend',x);
  if(s.zona){cambia(d,'s_tipo','');add(TXT('s_zserv','Área o servicio que controla',s.zserv,'Ej. UCI · piso 2')+TXT('s_zgas','Gas',s.zgas,'Ej. Oxígeno')+SEL('s_zcaja','Caja',s.zcaja||SIN,[SIN,'Empotrada con visor','Sobrepuesta con visor'])+NUM('s_zalt','Altura al piso (m)',s.zalt));}
  add(CUERPO(s,o,['Latón','Bronce','Acero al carbón','Hierro dúctil','Acero inoxidable','PE 100'])+SEL('s_clase','Clase / presión',s.clase||SIN,[SIN,'600 WOG','1000 WOG','150#','300#','600#','PN10','PN16','PN40'])+(/^$|Bola/.test(s.tipo||'')?SEL('s_paso','Paso',s.paso||SIN,[SIN,'Total','Reducido']):''));}
 if(o.type==='medidor'){const r=CAL[Object.keys(CAL).find(k=>(s.tipo||'Diafragma').startsWith(k))];cambia(d,'s_g',SEL('s_g','Calibre',s.g||SIN,[SIN,...GS.filter(g=>{const v=+g.slice(1);return!r||(v>=r[0]&&v<=r[1]);}),'Otro']));}
 if(o.type==='regulador'){quita(d,'s_tipo',/^(Etapa simple|Doble etapa|Con alivio)$/,s.tipo);if(!/GLP/.test(s.tipo||''))quita(d,'s_conx',/POL/,s.conx);}
 return d.innerHTML;
};

/* ---------- despiece ---------- */
let VIEJO=false;
const M1='\u0001',MARCAS={zona:'Caja de válvula de zona',alarma:'Alarma de presión de área',cil:'Manifold de cilindros',vie:'Tanque criogénico (VIE)'};
const min=c=>/^PE/.test(c)?c:c.charAt(0).toLowerCase()+c.slice(1);
const J=a=>a.filter(Boolean).join(' · '),cu=n=>{const c=dato((n.sp||{}).cuerpo)||res(n).cuerpo;return c?'cuerpo '+min(c):'';},un=(n,v)=>dato(v)||res(n).union;
const T170={
 union:(n,s)=>[un(n,s.tipo),cu(n),dato(s.clase),dato(s.norma),s.marca],
 union_u:(n,s)=>[dato(s.conx)||'Roscada',cu(n),s.pmax&&`Pmáx ${s.pmax} ${s.pu||'psi'}`,dato(s.norma),s.marca],
 brida:(n,s)=>[dato(s.conf),dato(s.clase),dato(s.norma),dato(s.cara),dato(s.emp)&&'empaque '+s.emp,s.marca],
 con_ciego:(n,s)=>[dato(s.tipo)||'Tapa ciega roscada (flare)',cu(n),s.marca],
 term_m:(n,s)=>[dato(s.rosca)||'NPT',cu(n),un(n)&&'al tubo: '+un(n).toLowerCase(),s.marca],
 tapon_m:(n,s)=>[dato(s.rosca)||'NPT',cu(n),dato(s.cabeza),s.marca],
 tapon_h:(n,s)=>[un(n,s.rosca),cu(n),s.marca],
 reduccion:(n,s)=>[dato(s.tipo)||'Concéntrica',un(n,s.conx),cu(n),s.marca],
 tee_red:(n,s)=>{let d='';try{d=redTxt(n);}catch(e){}return[d,un(n,s.conx),cu(n),s.marca];},
 valvula:(n,s)=>[s.zona&&M1+'zona',s.zona&&s.zserv,s.zona&&s.zgas,s.zona&&dato(s.zcaja),cu(n),dato(s.clase),dato(s.paso)&&'paso '+s.paso.toLowerCase(),s.marca],
 tanque:(n,s)=>/cilindros/i.test(s.tipo||'')?[M1+'cil',sust(n),+s.ncil>0&&s.ncil+' cilindros',+s.ccil>0&&s.ccil+' m³ c/u',dato(s.conm)&&'conmutación '+s.conm.toLowerCase(),s.marca]:/criog/i.test(s.tipo||'')?[M1+'vie',sust(n),capT(n),+s.nvap>0&&s.nvap+' vaporizadores ambientales',s.pserv&&'P servicio '+s.pserv,dato(s.resp)&&'reserva: '+s.resp.toLowerCase(),s.marca]:null};
T170.term_h=T170.term_m;
const esCen=n=>n&&n.type==='tanque'&&/cilindros|criog/i.test((n.sp||{}).tipo||'');
const rec=n=>(n.sp&&n.sp.rec)||{},sust=n=>{const r=rec(n);return r.sust==='Otra sustancia'?(r.otra||'Otra sustancia'):r.sust||(esCen(n)?'Oxígeno':'GLP');},capT=n=>{const r=rec(n);return+r.cap>0?(+r.cap).toLocaleString('es-CO')+' '+(r.ucap||'gal'):'';};
const spt0=window.spt;
window.spt=function(n){
 if(VIEJO||!n)return spt0.apply(this,arguments);
 if(n.type==='sen_pre'&&/Alarma/.test((n.sp||{}).tipo||''))return' · '+M1+'alarma'+spt0.apply(this,arguments);
 const f=T170[n.type],a=f&&f(n,n.sp||{});if(!a){const s=n.sp||{};let t=spt0.apply(this,arguments);if(/^(medidor|regulador)$/.test(n.type)){const x=J([dato(s.conx),n.type==='regulador'&&s.opso!=='No'&&dato(s.opso)]);if(x)t+=' · '+x;t=t.replace(' · '+SIN,'');}return t;}
 const t=J(a);return t?' · '+t:'';
};
/* nombre del recipiente aunque solo se haya llenado la capacidad (antes: «Tanque de undefined») */
if(window.REC25&&REC25.nombre){const f=REC25.nombre;REC25.nombre=n=>VIEJO?f(n):esCen(n)?'Tanque':J(['Tanque de '+sust(n)]).trim()+(capT(n)?' '+capT(n):'');}
/* tomas de gases medicinales e industriales: caudal, no potencia ni accesorios de combustión */
const TOMAS=(window.O2_TOMAS||[]).map(x=>x[0]).filter(x=>x!=='Otro equipo'),flu=()=>{try{return V40flu.fl().n;}catch(e){return'Oxígeno';}},porQ=()=>{try{return!!V40flu.porCaudal();}catch(e){return false;}};
const esToma=n=>n&&n.type==='consumo'&&n.eq&&n.eq.nombre&&n.eq.nombre!=='Ninguno'&&(TOMAS.includes(n.eq.nombre)||porQ());
const gasToma=n=>porQ()?flu():/aire/i.test(n.eq.nombre)?'Aire':'Oxígeno';
const clave=r=>[r.cat,r.name,r.spec,r.nw?'N':(r.est||'E')].join('|');
const bom0=window.bom;
window.bom=function(){
 const T=S.nodes.filter(esToma),EQS=T.map(n=>n.eq);let L;
 T.forEach(n=>{n.eq=null;});try{L=bom0.apply(this,arguments);}finally{T.forEach((n,i)=>{n.eq=EQS[i];});}
 const vis=n=>!(window.CAPOFF&&CAPOFF(n));
 L.forEach(r=>{const i=r.spec.indexOf(M1);if(i<0)return;const m=/\u0001(\w+)/.exec(r.spec)[1];r.name=MARCAS[m];r.spec=r.spec.replace(' · '+M1+m,'');r.k=clave(r);});
 const X=[];T.filter(vis).forEach(n=>{const obra=n.obra||'Nueva',nw=obra==='Nueva',e=n.eq,s=n.sp||{},r={cat:'Equipos',name:e.nombre,spec:J([+e.qlm>0?e.qlm+' L/min':'caudal sin definir',gasToma(n),e.p,dato(s.ut)]),q:1,u:'u',refs:[n.tag],nw,est:obra};r.k=clave(r);const y=X.find(z=>z.k===r.k);if(y){y.q++;y.refs.push(n.tag);}else X.push(r);});
 if(X.length){let i=-1;L.forEach((r,j)=>{if(/^(Tubería|Accesorios|Componentes|Equipos)$/.test(r.cat))i=j;});L.splice(i+1,0,...X);}
 adaptadores(L,vis);
 if(!VIEJO&&S.prices&&Object.keys(S.prices).length&&L.some(r=>S.prices[r.k]==null))precios(L);
 return L;
};
/* adaptadores de transición: los mismos que muestra el dibujo donde se encuentran tuberías de distinto material o unión.
   Si un componente (transición, válvula, brida…) ya está en ese punto, no se suma nada: la pieza es él */
const corta=p=>`${p.mat} (${(R3.NOMS[R3.sisDe(p)]||'').replace(/ por capilaridad| \(flare\)/,'').toLowerCase()})`;
function adaptadores(L,vis){const X=[];S.nodes.filter(vis).forEach(n=>{let T=[];try{T=R3.transiciones(n);}catch(e){}if(!T.length)return;const nw=ADJ(n.id).some(p=>p.obra!=='Existente');
  T.forEach(({p,p0})=>{const r={cat:'Accesorios',name:'Adaptador de transición',spec:`Ø ${p.dia}" ${corta(p0)} × ${corta(p)}`,q:1,u:'u',refs:n.tag?[n.tag]:[],nw,est:nw?'Nueva':'Existente'};r.k=clave(r);const y=X.find(z=>z.k===r.k);if(y){y.q++;if(n.tag&&!y.refs.includes(n.tag))y.refs.push(n.tag);}else X.push(r);});});
 if(!X.length)return;let i=L.findIndex(r=>r.cat==='Accesorios'&&r.name.localeCompare('Adaptador de transición')>0);if(i<0){i=0;L.forEach((r,j)=>{if(/^(Tubería|Accesorios)$/.test(r.cat))i=j+1;});}L.splice(i,0,...X);}
/* un renglón que cambió de descripción hereda el precio que ya tenía; el precio anterior no se borra */
function precios(L){let V;const RT=window.REG_T,io=RT?RT.findIndex(x=>x[0]==='Regulador de línea O₂'):-1,ro=io<0?null:RT.splice(io,1)[0];/* con los nombres de antes, también el de este regulador */
 VIEJO=true;try{V=bom0();}catch(e){return;}finally{VIEJO=false;if(ro)RT.splice(io,0,ro);}
 const K=new Set(L.map(r=>r.k)),KV=new Set(V.map(r=>r.k)),MK=Object.values(MARCAS),sob=V.filter(r=>S.prices[r.k]!=null),us=new Set();
 L.forEach(r=>{if(KV.has(r.k)||S.prices[r.k]!=null||r.name==='Adaptador de transición')return;const v=sob.find(x=>x.cat===r.cat&&(!K.has(x.k)||MK.includes(r.name))&&/* un renglón que se separó de otro que sigue existiendo (p. ej. la alarma, antes «Sensor de presión») */x.refs.some(t=>r.refs.includes(t))&&!us.has(x.k+r.refs[0]));if(v){us.add(v.k+r.refs[0]);S.prices[r.k]=S.prices[v.k];}});}

/* equipos de consumo: el renglón dice lo que la ficha ya sabe del equipo; [nombre, descripción, sin conexión flexible] */
const EQP=window.ISO_EQUIPOS,pl=(v,a,b)=>+v>0?v+' '+(+v===1?a:b):'';
window.EQDESP=(e,gas)=>{if(VIEJO)return null;const n=EQP.limpio(e.nombre),z=EQP.tipo(e.nombre)==='matriz';
 return[n,J([+e.kw>0?e.kw+' kW':'potencia sin definir',pl(e.nq,'quemador','quemadores'),pl(e.nf,'flauta','flautas'),pl(e.cub,'cuba','cubas'),pl(e.ban,'bandeja','bandejas'),+e.cap>0&&e.cap+(/risol/.test(n)?' kg':' L'),z&&pl(e.zonas||3,'zona','zonas'),gas,e.red||'Baja presión',e.p]),z];};
/* datos propios de los equipos de la paleta que aún no los tenían (los del catálogo ya los traían).
   Estimaciones de referencia: agua ΔT 25 °C y 35 °C con rendimiento 85 % y 80 %; generador, rendimiento eléctrico 30 % */
{const A=window.EQATTR,v=(e,k,d)=>+e[k]>0?+e[k]:d,P=(k,f,est)=>{if(A&&!A[k])A[k]={f,est};};
 P('Estufa residencial',[['nq','Nº de quemadores','n',4]],e=>({kw:v(e,'nq',4)*2.25}));P('Estufa industrial',[['nq','Nº de quemadores','n',4]],e=>({kw:v(e,'nq',4)*7.5}));
 P('Freidora',[['cap','Aceite por cuba (L)','n',8],['cub','Nº de cubas','n',2]],e=>({kw:v(e,'cap',8)*v(e,'cub',2)}));P('Plancha / asador',[['area','Área de cocción (m²)','n',.5]],e=>({kw:v(e,'area',.5)*24}));
 P('Calentador de paso',[['ca','Agua caliente (L/min)','n',10]],e=>({kw:v(e,'ca',10)*4.186*25/60/.85}));P('Calentador de acumulación',[['cap','Capacidad (L)','n',200]],e=>({kw:v(e,'cap',200)*4.186*35/3600/.8}));
 P('Caldera',[['pu','Potencia útil (kW)','n',50]],e=>({kw:v(e,'pu',50)/.88}));P('Generador a gas',[['ke','Potencia eléctrica (kW)','n',12]],e=>({kw:v(e,'ke',12)/.3}));}

/* ---------- encabezado: la misma pieza 3D del dibujo ---------- */
const IC=new Map();
/* qué pieza 3D le corresponde a un elemento del plano: la usan la imagen del encabezado y el visor del panel (v177) */
function queEs(o,k){let t,sp={},mat,dia=o.dia,op={est:o.est,eq:o.eq};
 if(k==='p'){t='tubo';mat=o.mat;}
 else{const r=res(o);mat=r.p?r.p.mat:o.mat;if(r.p)dia=r.p.dia;t=o.type;sp=Object.assign({},o.sp);
  if(t==='te'){const L=ADJ(o.id);if(L.length<2)t='tubo';else if(L.length>2)t='te';else{const v=L.map(p=>{const q=N(p.a===o.id?p.b:p.a);return dirv(o,q);}),c=v[0][0]*v[1][0]+v[0][1]*v[1][1]+v[0][2]*v[1][2];t=c<-.97?'tubo':'codo';}}}
 op.dia=dia;return{t,sp,mat,op};}
window.QUEES170=queEs;
function pieza3d(o,k){
 if(!R3.on||!R3.iniciar())return'';const{t,sp,mat,op}=queEs(o,k),dia=op.dia,q=[t,mat,dia,R3.gas&&R3.gas(),o.est,o.type==='consumo'&&o.eq?JSON.stringify([o.eq.nombre,(R3.equipo(o.eq)||{}).k]):'',k==='p'?o.union:'',...['tipo','cuerpo','conx','con','rosca','cabeza','conf','ext','prot','act','opso','zona','tapa','dp','func','estado','ncil'].map(x=>sp[x])].join('|');
 if(!IC.has(q)){let u='';try{const c=R3.icono(t,sp,mat,150,104,op);u=c?c.toDataURL():'';}catch(e){}if(IC.size>300)IC.clear();IC.set(q,u);}
 const u=IC.get(q);return u?`<img class="p170" src="${u}" width="150" height="104" alt="">`:'';}
if(window.ELEMICO){const f=ELEMICO.svgFor,g=ELEMICO.nombre;
 ELEMICO.svgFor=function(o,k){let h='';try{if(o)h=pieza3d(o,k);}catch(e){}return h||f.apply(this,arguments);};
 ELEMICO.nombre=function(o,k){if(o&&k!=='p'){const s=o.sp||{};if(o.type==='valvula'&&s.zona)return MARCAS.zona;if(esCen(o))return/criog/i.test(s.tipo)?MARCAS.vie:MARCAS.cil;if(o.type==='sen_pre'&&/Alarma/.test(s.tipo||''))return MARCAS.alarma;if(o.type==='te')return acc(o);if(o.type!=='consumo'){try{return cname(o)||g.apply(this,arguments);}catch(e){}}}return g.apply(this,arguments);};}
/* qué accesorio es un nodo, con el mismo criterio del despiece */
function acc(o){const L=ADJ(o.id);if(!L.length)return'Nodo';if(L.length===1)return'Extremo de tubería';if(L.length>3)return'Cruz';if(L.length===3)return L.some(p=>p.dia!==L[0].dia)?'Tee reducida':'Tee';
 const v=L.map(p=>dirv(o,N(p.a===o.id?p.b:p.a))),c=v[0][0]*v[1][0]+v[0][1]*v[1][1]+v[0][2]*v[1][2],g=Math.round(180-Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI);return g>=5?`Codo ${g}°`:L[0].dia!==L[1].dia?'Reducción':L[0].mat!==L[1].mat?'Cambio de material':'Empalme recto';}

/* «Ficha completa» y su PDF: rótulos de la propia ficha y lo que el dibujo resuelve por la tubería */
window.FICHA170=n=>{const rot={},sp=[],eq=[];try{
 caja(window.spx(n)||'').querySelectorAll('[data-k^="s_"]').forEach(x=>{const l=x.previousElementSibling;if(l&&l.tagName==='LABEL')rot[x.dataset.k.slice(2)]=l.textContent.trim();});
 if(n.type==='consumo'&&n.eq){((window.EQATTR||{})[n.eq.nombre]||{f:[]}).f.forEach(f=>{rot[f[0]]=f[1];});const q=R3.equipo(n.eq),f=v=>(+v).toLocaleString('es-CO');if(q)eq.push(['Medidas (ancho × fondo × alto)',`${f(q.W)} × ${f(q.D)} × ${f(q.H)} m`]);}
 else{const r=res(n),s=n.sp||{};if(n.type==='te'||n.type==='tee_red'){if(n.type==='te')sp.push(['Accesorio',acc(n)]);R3.transiciones(n).forEach(t=>sp.push(['Adaptador de transición',`a ${t.p.mat} Ø ${t.p.dia}"`]));}
  if(r.cuerpo&&!dato(s.cuerpo))sp.push(['Material del cuerpo',r.cuerpo]);if(r.union&&!/Extremo|Nodo/.test(n.type==='te'?acc(n):''))sp.push(['Unión con el tubo',uneCon(n,r)]);}
 }catch(e){}return{rot,sp,eq};};

/* ---------- panel ---------- */
const css=document.createElement('style');css.textContent=`#pp .r170{font-size:12px;line-height:1.5;margin:6px 0 8px;padding:7px 10px;border-radius:9px;background:rgba(90,140,200,.12);border:1px solid rgba(143,201,255,.22)}#pp .r170 b{font-weight:600}
#pp .a170{font-size:12px;margin:5px 0;padding:6px 9px;border-left:3px solid #ffb020;background:rgba(255,176,32,.1)}#pp .a170 button{margin-top:4px}#pp:has(.p170) .phd .symi{display:none}.pheroicbox .p170,.fheroic24 .p170{display:block;width:150px;height:auto;max-width:100%;margin:auto}`;document.head.appendChild(css);
const sec=(pp,re)=>[...pp.querySelectorAll('details')].find(d=>re.test((d.querySelector('summary')||{}).textContent||''));
const cuerpoSec=d=>d.querySelector('.pb')||d;
function nueva(pp,t,h){const ref=sec(pp,/Recipiente|Identificaci/),d=document.createElement('details');d.className='pac';d.open=true;d.dataset.key='s170';d.innerHTML=`<summary><span>⚙️</span><span>${t}</span></summary><div class="pb">${h}</div>`;if(ref)ref.after(d);else pp.appendChild(d);}
const oculta=(pp,k)=>{const x=pp.querySelector(`[data-k="${k}"]`);if(!x)return;x.style.display='none';const l=x.previousElementSibling;if(l&&l.tagName==='LABEL')l.style.display='none';};
/* con qué se une al tubo: manda «Conexión a la tubería», luego la conexión propia de la pieza */
function uneCon(o,r){const s=o.sp||{},c=dato(s.con),x=dato(s.conx);if(c)return c;if(o.type==='tapon_h'&&dato(s.rosca))return s.rosca;if(/^(regulador|medidor|valvula)$/.test(o.type)&&/^(Bridada|Wafer)/.test(x))return x;return r.union;}
function fichaExtra(){
 const pp=document.getElementById('pp');if(!pp||!sel||(Array.isArray(ms)&&ms.length>1)||sel.k==='a')return;const o=so();if(!o||pp.querySelector('.r170'))return;
 /* un valor guardado que la lista no trae se muestra tal cual, no la primera opción */
 pp.querySelectorAll('select[data-k]').forEach(x=>{const k=x.dataset.k,m={a:'anc',e:'eq',s:'sp'}[k[1]==='_'?k[0]:''],v=m?(o[m]||{})[k.slice(2)]:o[k];if(typeof v==='string'&&v&&![...x.options].some(q=>q.value===v)&&k!=='type'){const q=document.createElement('option');q.value=q.textContent=v;x.appendChild(q);x.value=v;}});
 const ide=sec(pp,/Identificaci/),r=sel.k==='n'?res(o):null;let h='';
 if(sel.k==='p'){h=`<b>${E(o.mat)}</b> Ø ${E(o.dia)}"<br>Unión: <b>${E(R3.NOMS[R3.sisDe(o)]||'—')}</b>`;}
 else if(r.p||r.cuerpo){const c=[];if(o.type==='te')c.push(`<b>${E(acc(o))}</b>${r.cuerpo&&!/Extremo|Nodo|Empalme/.test(acc(o))?' de '+E(min(r.cuerpo)):''}`);else if(o.type==='consumo'&&R3.equipo(o.eq)){const q=R3.equipo(o.eq),f=v=>(+v).toLocaleString('es-CO');c.push(`Medidas: <b>${f(q.W)} × ${f(q.D)} × ${f(q.H)} m</b> (ancho × fondo × alto)`);}else if(r.cuerpo)c.push(`Cuerpo: <b>${E(r.cuerpo)}</b>`);
  if(o.type==='te'||o.type==='tee_red')R3.transiciones(o).forEach(t=>c.push(`Adaptador de transición a <b>${E(t.p.mat)}</b> Ø ${E(t.p.dia)}"`));
  if(r.p)c.push(`Tubería: <b>${E(r.p.mat)}</b> Ø ${E(r.p.dia)}"`);if(r.union&&!/Extremo|Nodo/.test(o.type==='te'?acc(o):''))c.push(`Unión con el tubo: <b>${E(uneCon(o,r))}</b>`);h=c.join('<br>');}
 if(h){const d=document.createElement('div');d.className='r170';d.innerHTML=h;const ref=pp.querySelector('.phero')||pp.querySelector('.phd');if(ref)ref.after(d);else pp.prepend(d);}
 /* encabezado: el nombre propio de la pieza; el icono pequeño sobra si arriba ya está la pieza 3D */
 {const t=pp.querySelector('.phd>b');if(t&&pp.querySelector('.p170'))[...t.parentElement.children].forEach(x=>{if(x!==t&&x.querySelector&&(x.matches('svg,img')||x.querySelector('svg,img')))x.style.display='none';});
  if(t&&sel.k==='n'&&o.type!=='te'){const m=esCen(o)||(o.sp||{}).zona||/Alarma/.test((o.sp||{}).tipo||'')?ELEMICO.nombre(o,'n'):o.type==='consumo'&&o.eq&&o.eq.nombre&&o.eq.nombre!=='Ninguno'?(/^Toma/.test(o.eq.nombre)?'Toma de gas':EQP.limpio(o.eq.nombre)):'';if(m)t.textContent=m+' · '+o.tag;else if(o.tag&&o.tag!==o.id&&t.textContent.endsWith('· '+o.id))t.textContent=t.textContent.slice(0,-o.id.length)+o.tag;}}
 if(sel.k!=='n')return;
 /* el material y el diámetro de un componente son los de su tubería */
 const Lp=ADJ(o.id);if(ide&&Lp.length&&o.type!=='te'&&o.type!=='tanque'){const m=ide.querySelector('[data-k="mat"]'),l=m&&m.previousElementSibling;if(l&&l.tagName==='LABEL'&&l.textContent.trim()==='Material')l.textContent='Material de la tubería';
  if(m&&m.style.display!=='none'&&!Lp.some(p=>p.mat===o.mat)&&!RO){const d=document.createElement('div');d.className='a170';d.innerHTML=`La tubería conectada es de <b>${E(r.p.mat)}</b> y aquí dice <b>${E(o.mat)}</b>. El dibujo usa la tubería y el despiece usa este dato.<br><button type="button">Usar ${E(r.p.mat)}</button>`;d.querySelector('button').onclick=()=>{hs();o.mat=r.p.mat;panel();draw();};m.after(d);}}
 const s=o.sp||{};
 if(esCen(o)){['vap28','legal28'].forEach(i=>{const x=document.getElementById(i);if(x&&!/GLP|Propano|Butano/.test(sust(o)))x.remove();});
  const rc=document.getElementById('rc25');if(rc){const x=rc.querySelector('[data-r="sust"]');if(x&&!rec(o).sust){x.value='Oxígeno';const p=rc.querySelector('summary .pn');if(p)p.textContent='Oxígeno';}
   ['diam','largo','ori','base','az','hbase','gbase','_htot','llen'].forEach(k=>{const y=rc.querySelector(`[data-r="${k}"]`);if(y&&y.parentElement)y.parentElement.style.display='none';});
   if(/cilindros/i.test(s.tipo))['cap','ucap'].forEach(k=>{const y=rc.querySelector(`[data-r="${k}"]`);if(y&&y.parentElement)y.parentElement.style.display='none';});}
  nueva(pp,/criog/i.test(s.tipo)?'Tanque criogénico (VIE)':'Manifold de cilindros',/criog/i.test(s.tipo)?NUM('s_nvap','Vaporizadores ambientales',s.nvap,'2')+TXT('s_pserv','Presión de servicio',s.pserv,'Ej. 10 bar')+SEL('s_resp','Reserva',s.resp||SIN,[SIN,'Manifold de cilindros','Segundo tanque','Sin reserva'])+MARCA(s)
   :NUM('s_ncil','Número total de cilindros',s.ncil,'8')+NUM('s_ccil','Contenido por cilindro (m³)',s.ccil,'Ej. 6,5')+SEL('s_conm','Conmutación entre bancos',s.conm||SIN,[SIN,'Automática','Semiautomática','Manual'])+TXT('s_pserv','Presión de salida',s.pserv,'Ej. 4 bar')+MARCA(s)+NOTA('El dibujo muestra dos bancos con la mitad de los cilindros cada uno (máximo 8 por banco).'));}
 if(esToma(o)&&!porQ()){const e=o.eq;['e_nombre','e_kw','e_pmin','e_pmed','e_gas','e_red','rTipo','rVol','rVs','rVi'].forEach(k=>oculta(pp,k));
  const d=sec(pp,/Equipo de consumo/);if(d){const t=d.querySelector('summary span:nth-child(2)');if(t)t.textContent='Toma de gas medicinal o industrial';const i=d.querySelector('summary span');if(i)i.textContent='🫁';
   cuerpoSec(d).insertAdjacentHTML('afterbegin',SEL('e_nombre','Tipo de toma o equipo',e.nombre,[...TOMAS,'Ninguno']).replace('data-k="e_nombre"','data-k="e_nombre" id="tm170"')+NUM('e_qlm','Caudal de diseño (L/min)',e.qlm)+SEL('s_ut','Unidad terminal / conexión',s.ut||SIN,[SIN,'DISS (CGA V-5)','NIST (ISO 5359)','AFNOR (NF S 90-116)','DIN 13260','Ohmeda / Chemetron (rápida)','Conexión roscada de equipo'])+NOTA('El fluido del proyecto es un gas combustible. Cambia el fluido a oxígeno en el modelador de flujo para calcular con este caudal.'));
   const x=document.getElementById('tm170');if(x)x.addEventListener('change',()=>{const q=(window.O2_TOMAS||[]).find(t=>t[0]===x.value);if(q&&q[1]>0)o.eq.qlm=q[1];});}}
}
const pn0=window.panel;window.panel=function(){const r=pn0.apply(this,arguments);try{fichaExtra();}catch(e){console.error('fichas170',e);}return r;};
/* las opciones que muestran u ocultan campos, o que cambian la pieza, refrescan la ficha al soltar */
const REF=/^(s_tipo|s_cuerpo|s_conx|s_con|s_rosca|s_conf|s_cabeza|s_act|s_estado|s_ncil|est|mat|dia|union|e_nombre|e_an|e_fo|e_al|e_nq|e_nf|e_cub|e_ban|e_zonas|e_enc)$/;
document.getElementById('pp').addEventListener('change',e=>{const t=e.target,k=t.dataset&&t.dataset.k;if(!k)return;const o=nodo();
 if(k==='type'&&o.sp){/* otro tipo de componente: se sueltan los datos que no existen en su ficha */let q=false;['tipo','conx','cuerpo','rosca','conf','clase','norma','g','opso','cabeza','cara','emp','zona'].forEach(x=>{if(o.sp[x]!=null){delete o.sp[x];q=true;}});if(q)setTimeout(()=>{panel();draw();},0);return;}
 if(REF.test(k))setTimeout(()=>{panel();},0);});
/* al cambiar material o diámetro de una tubería, los componentes que tenían ese mismo valor la siguen */
let ANTES=null;
const guarda=e=>{const k=e.target&&e.target.dataset&&e.target.dataset.k;ANTES=null;if(!sel||sel.k!=='p'||!/^(mat|dia)$/.test(k||''))return;const p=so();if(p)ANTES={p,k,v:p[k]};};
const sigue=()=>{const a=ANTES;ANTES=null;if(!a||a.p[a.k]===a.v)return;let c=false;[a.p.a,a.p.b].forEach(id=>{const n=N(id);if(!n||n[a.k]!==a.v)return;if(ADJ(id).some(p=>p!==a.p&&p[a.k]===a.v))return;n[a.k]=a.p[a.k];c=true;});if(c)draw();};
const PP=document.getElementById('pp');PP.addEventListener('input',guarda,true);PP.addEventListener('input',sigue);
/* central de oxígeno recién insertada: la sustancia queda registrada desde el inicio */
const ins0=window.V26ins;window.V26ins=function(n){const r=ins0?ins0.apply(this,arguments):undefined;try{if(esCen(n)&&!rec(n).sust){const g=porQ()&&window.REC25&&REC25.SUST[flu()]?flu():'Oxígeno',s=REC25.SUST[g];n.sp.rec=Object.assign({sust:g,rot:s[0],franja:s[1],cuerpo:s[2]},n.sp.rec);}}catch(e){}return r;};
})();
